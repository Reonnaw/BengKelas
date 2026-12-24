import { BufferGeometry, Matrix4, Vector3 } from "three";
import { LoftGeometry } from "three/addons/geometries/LoftGeometry.js";
import { tube } from "@/components/viewer/geometry";
import type { Item, Triple } from "./shapes";

/** Satu irisan melintang panel, dari tepi atas ke tepi bawah. Tiap titiknya menjadi garis lipatan. */
type Row = readonly Triple[];
/** Titik di permukaan panel: nomor irisannya, lalu nomor lipatannya. Keduanya boleh pecahan. */
type Spot = readonly [row: number, fold: number];
/** Garis melintang di permukaan panel, dari satu titik ke titik lain. */
type Rib = readonly [...Spot, ...Spot];

type PanelShape = {
  /** 0 membuat bidang di antara lipatan rata, 1 membuatnya melengkung tanpa lipatan. */
  soft?: number;
  /** Irisan yang ikut dilipat tegas, bukan dilewati lengkungan halus. */
  creases?: number[];
};

/** Lebar potongan miring di setiap lipatan, supaya lipatannya menangkap cahaya. */
const BEVEL = 0.03;
/** Tepi panel menekuk ke dalam sedalam ini, supaya celah antar panel terlihat gelap. */
const EDGE = 0.1;
const STEPS_ALONG = 6;
const PATCH_STEPS = 5;
const PATCH_SPANS = 12;

const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);

/** Kurva Catmull-Rom yang melewati semua nilai. `position` 1,5 berarti di tengah nilai kedua dan ketiga. */
function smoothValue(values: readonly number[], position: number) {
  const i = Math.min(Math.max(Math.floor(position), 0), values.length - 2);
  const w = position - i;
  const [from, to] = [values[i], values[i + 1]];
  const before = values[i - 1] ?? from * 2 - to;
  const after = values[i + 2] ?? to * 2 - from;
  const [enter, leave] = [(to - before) / 2, (after - from) / 2];
  return from + w * (enter + w * (3 * (to - from) - 2 * enter - leave + w * (2 * (from - to) + enter + leave)));
}

/**
 * Panel bodi di sisi kiri motor. Irisannya ditulis dari depan ke belakang, dan titik di tiap irisan
 * dari atas ke bawah. Urutan ini yang membuat permukaannya menghadap keluar.
 */
export function panel(rows: Row[], { soft = 0.22, creases = [] }: PanelShape = {}) {
  const lastRow = rows.length - 1;
  const lastFold = rows[0].length - 1;
  const bounds = [0, ...creases, lastRow];
  const runs = bounds.slice(1).map((to, i) => ({
    from: bounds[i],
    to,
    folds: rows[0].map((_, fold) => [0, 1, 2].map((axis) => rows.slice(bounds[i], to + 1).map((row) => row[fold][axis]))),
  }));

  function foldsAt(row: number) {
    const run = runs.findLast(({ from }) => from <= row) ?? runs[0];
    return run.folds.map((axes) => axes.map((values) => smoothValue(values, row - run.from)));
  }

  function pointAt(folds: number[][], fold: number) {
    const from = clamp(Math.floor(fold), 0, lastFold - 1);
    const [x, y, z] = [0, 1, 2].map((axis) => {
      const flat = folds[from][axis] + (folds[from + 1][axis] - folds[from][axis]) * (fold - from);
      return flat + (smoothValue(folds.map((point) => point[axis]), fold) - flat) * soft;
    });
    return new Vector3(x, y, z);
  }

  function createSolid() {
    const stops = [
      0,
      ...runs.flatMap(({ from, to }) => [
        from + 0.04,
        ...Array.from({ length: (to - from) * STEPS_ALONG - 1 }, (_, i) => from + (i + 1) / STEPS_ALONG),
        to - 0.04,
      ]),
      lastRow,
    ];
    const grid = stops.map((stop) => {
      const folds = foldsAt(stop);
      const inner = Array.from({ length: lastFold }, (_, i) => {
        const length = Math.hypot(...[0, 1, 2].map((axis) => folds[i + 1][axis] - folds[i][axis]));
        const cut = Math.min(0.25, BEVEL / Math.max(length, 0.001));
        return [i + cut, i + 0.35, i + 0.65, i + 1 - cut];
      });
      return [0, ...inner.flat(), lastFold].map((fold) => pointAt(folds, fold));
    });
    const [bottom, right] = [grid.length - 1, grid[0].length - 1];

    /** Baris dan kolom terluar digandakan: yang pertama miring, yang kedua menekuk ke dalam. */
    const sections = Array.from({ length: bottom + 3 }, (_, i) =>
      Array.from({ length: right + 3 }, (_, j) => {
        const [row, column] = [clamp(i - 1, 0, bottom), clamp(j - 1, 0, right)];
        const ring = Math.min(i, j, bottom + 2 - i, right + 2 - j);
        if (ring > 1) return grid[row][column];
        const back = grid[Math.min(row + 1, bottom)][column].clone().sub(grid[Math.max(row - 1, 0)][column]);
        const down = grid[row][Math.min(column + 1, right)].clone().sub(grid[row][Math.max(column - 1, 0)]);
        return grid[row][column].clone().addScaledVector(down.cross(back).normalize(), ring === 1 ? -BEVEL : -EDGE);
      }),
    );
    return new LoftGeometry(sections, { closed: false });
  }

  function locate([row, fold]: Spot) {
    const step = 0.03;
    const [r, f] = [clamp(row, step, lastRow - step), clamp(fold, step, lastFold - step)];
    const at = (u: number, v: number) => pointAt(foldsAt(u), v);
    const down = at(r, f + step).sub(at(r, f - step));
    const back = at(r + step, f).sub(at(r - step, f));
    return { point: at(row, fold), outward: down.cross(back).normalize() };
  }

  function lifted(spot: Spot, lift: number) {
    const { point, outward } = locate(spot);
    return point.addScaledVector(outward, lift);
  }

  return {
    solid: createSolid(),

    /** Lembar tipis yang menempel di permukaan panel, misalnya kaca lampu dan aksen. Arah garisnya bebas. */
    patch(lines: Rib[], lift = 0.025) {
      const [first, last] = [lines[0], lines[lines.length - 1]];
      const isFacingIn = (first[3] - first[1]) * (last[0] - first[0]) < (first[2] - first[0]) * (last[1] - first[1]);
      const ribs = isFacingIn ? lines.map(([row, fold, toRow, toFold]): Rib => [toRow, toFold, row, fold]) : lines;
      const steps = (ribs.length - 1) * PATCH_STEPS;
      const sections = Array.from({ length: steps + 1 }, (_, i) => {
        const [fromRow, fromFold, toRow, toFold] = [0, 1, 2, 3].map((n) => smoothValue(ribs.map((rib) => rib[n]), i / PATCH_STEPS));
        const at = (share: number, height: number) =>
          lifted([fromRow + (toRow - fromRow) * share, fromFold + (toFold - fromFold) * share], height);
        const face = Array.from({ length: PATCH_SPANS + 1 }, (_, j) => at(0.02 + (j / PATCH_SPANS) * 0.96, lift));
        return [at(0, -0.05), at(0, lift * 0.5), ...face, at(1, lift * 0.5), at(1, -0.05)];
      });
      return new LoftGeometry(sections, { capStart: true, capEnd: true });
    },

    /** Garis sambungan atau lis di permukaan panel. */
    seam(spots: Spot[], radius = 0.014) {
      const steps = (spots.length - 1) * 6;
      const points = Array.from({ length: steps + 1 }, (_, i) => {
        const [row, fold] = [0, 1].map((n) => smoothValue(spots.map((spot) => spot[n]), i / 6));
        return lifted([row, fold], radius * 0.3).toArray();
      });
      return tube(points, radius, steps);
    },

    /** Menempelkan benda di permukaan panel. Sumbu z benda itu menghadap keluar. */
    mount(shape: BufferGeometry, spot: Spot, lift = 0) {
      const { outward } = locate(spot);
      const across = new Vector3(0, 1, 0).cross(outward).normalize();
      const basis = new Matrix4().makeBasis(across, outward.clone().cross(across), outward);
      return shape.applyMatrix4(basis.setPosition(lifted(spot, lift)));
    },
  };
}

/** Balok bersudut yang mengikuti deretan irisan, misalnya rumah spion dan tabung knalpot. Arah putar sudutnya bebas. */
export function block(sections: Row[], bevel = BEVEL) {
  const [first, next] = sections.map((row) => row.map((point) => new Vector3(...point)));
  const turn = first.reduce((sum, point, i) => sum.add(point.clone().sub(first[0]).cross(first[(i + 1) % first.length].clone().sub(first[0]))), new Vector3());
  const travel = next.reduce((sum, point, i) => sum.add(point).sub(first[i]), new Vector3());
  const rows = turn.dot(travel) < 0 ? sections.map((row) => row.toReversed()) : sections;
  const corners = rows[0].map((_, corner) => [0, 1, 2].map((axis) => rows.map((row) => row[corner][axis])));
  const slices = Array.from({ length: (rows.length - 1) * STEPS_ALONG + 1 }, (_, i) => {
    const points = corners.map((axes) => {
      const [x, y, z] = axes.map((values) => smoothValue(values, i / STEPS_ALONG));
      return new Vector3(x, y, z);
    });
    return points.flatMap((point, j) =>
      [points.at(j - 1)!, points[(j + 1) % points.length]].map((next) =>
        point.clone().lerp(next, Math.min(0.3, bevel / Math.max(point.distanceTo(next), 0.001))),
      ),
    );
  });
  return new LoftGeometry(slices, { capStart: true, capEnd: true });
}

/** Panel yang melewati garis tengah motor. Cukup tulis dari garis tengah ke tepi kirinya. */
export const centredPanel = (rows: Row[], shape?: PanelShape) =>
  panel(
    rows.map((row) => [...row.slice(1).reverse().map(([x, y, z]): Triple => [x, y, -z]), ...row]),
    shape,
  );

/** Benda di sisi kiri beserta cerminannya di sisi kanan. */
export const paired = (items: Item[]) => [...items, ...items.map(([finish, shape]): Item => [finish, mirrored(shape)])];

/** Urutan titiknya ikut dibalik, supaya permukaan cerminannya tetap menghadap keluar. */
function mirrored(shape: BufferGeometry) {
  const copy = new BufferGeometry().copy(shape).scale(1, 1, -1);
  const position = copy.index ?? Array.from({ length: copy.getAttribute("position").count }, (_, i) => i);
  const order = Array.isArray(position) ? position : Array.from(position.array);
  for (let i = 0; i < order.length; i += 3) [order[i], order[i + 2]] = [order[i + 2], order[i]];
  return copy.setIndex(order);
}
