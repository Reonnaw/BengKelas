import { type BufferGeometry, Quaternion, Shape, SphereGeometry, Vector3 } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Finish } from "@/components/viewer/finish";
import { hexagon, plate, roundedShape } from "@/components/viewer/geometry";

// Bentuk yang dipakai semua motor. Satuannya desimeter. Titik nol ada di poros roda depan,
// motor menghadap ke x negatif, dan z positif adalah sisi kiri motor.

export const WHEEL_RADIUS = 2.5;

export type Item = readonly [finish: Finish, geometry: BufferGeometry];
export type MergedParts = { finish: Finish; geometry: BufferGeometry }[];
export type Side = 1 | -1;
export type Triple = [x: number, y: number, z: number];

/** Benda dengan bahan yang sama digabung supaya HP cukup menggambar beberapa benda saja. */
export function mergeByFinish(items: readonly Item[]): MergedParts {
  const finishes = [...new Set(items.map(([finish]) => finish))];
  return finishes.map((finish) => ({
    finish,
    geometry: mergeGeometries(
      items
        .filter((item) => item[0] === finish)
        .map(([, shape]) => (shape.index ? shape : numbered(shape))),
    ),
  }));
}

/** Bentuk yang titiknya belum bernomor. Nomor dipakai supaya titik yang sama tidak disimpan berulang. */
function numbered(shape: BufferGeometry) {
  return shape.setIndex(Array.from({ length: shape.getAttribute("position").count }, (_, i) => i));
}

/** Memindahkan sekumpulan benda sekaligus. */
export function moved(items: Item[], move: (shape: BufferGeometry) => BufferGeometry) {
  return items.map(([finish, shape]): Item => [finish, move(shape)]);
}

export function box(width: number, height: number, depth: number, radius = 0.06) {
  const [x, y] = [width / 2, height / 2];
  return plate(roundedShape([[-x, -y], [x, -y], [x, y], [-x, y]], radius), -depth / 2, depth / 2, 0.02);
}

export type Point = { x: number; y: number };

/** Tutup mesin lonjong. Kedua ujungnya bulat dan boleh berbeda besarnya. */
export const cover = (from: Point, to: Point, radius: number, endRadius: number) =>
  new Shape()
    .absarc(from.x, from.y, radius, Math.PI / 2, Math.PI * 1.5, false)
    .absarc(to.x, to.y, endRadius, -Math.PI / 2, Math.PI / 2, false)
    .closePath();

export const ellipsoid = (x: number, y: number, z: number) => new SphereGeometry(1, 20, 12).scale(x, y, z);
export const upright = (shape: BufferGeometry) => shape.rotateX(-Math.PI / 2);

/** Mengarahkan benda yang dibuat sepanjang sumbu z, supaya pangkalnya di `from` dan ujungnya menuju `to`. */
export function aimed(shape: BufferGeometry, from: Triple, to: Triple) {
  const direction = new Vector3(...to).sub(new Vector3(...from)).normalize();
  return shape
    .applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), direction))
    .translate(...from);
}

/** Baut segi enam yang kepalanya menghadap ke samping motor. */
export const bolts = (points: [x: number, y: number][], from: number, to: number, radius = 0.085) =>
  points.map(([x, y]): Item => ["darkSteel", hexagon(radius, from, to).translate(x, y, 0)]);
