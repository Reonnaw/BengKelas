import {
  CatmullRomCurve3,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  LatheGeometry,
  Path,
  Shape,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { LoftGeometry } from "three/addons/geometries/LoftGeometry.js";

type Point = [x: number, y: number];

const TAU = Math.PI * 2;

/** Sudut-sudut yang membagi rata satu lingkaran. */
export function around(count: number, offset = 0) {
  return Array.from({ length: count }, (_, i) => offset + (i / count) * TAU);
}

/** Permukaan dalam mangkuk piston dan ring juga harus terlihat. */
export const LATHE_SIDE = DoubleSide;

export function circleHole([x, y]: Point, radius: number, segments = 16) {
  const points = Array.from({ length: segments }, (_, i) => {
    const angle = (-i / segments) * TAU;
    return new Vector2(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
  });
  return new Path(points);
}

/** Bentuk datar dari titik-titik sudut, dengan setiap sudut dibulatkan. */
export function roundedShape(points: Point[], radius: number) {
  const shape = new Shape();
  points.forEach(([x, y], i) => {
    const corner = new Vector2(x, y);
    const previous = new Vector2(...points[(i + points.length - 1) % points.length]);
    const next = new Vector2(...points[(i + 1) % points.length]);
    const trim = Math.min(radius, corner.distanceTo(previous) / 2, corner.distanceTo(next) / 2);
    const start = corner.clone().lerp(previous, trim / corner.distanceTo(previous));
    const end = corner.clone().lerp(next, trim / corner.distanceTo(next));

    if (i === 0) shape.moveTo(start.x, start.y);
    else shape.lineTo(start.x, start.y);
    shape.quadraticCurveTo(x, y, end.x, end.y);
  });
  shape.closePath();
  return shape;
}

/** Lingkaran bergerigi. `radius` diukur di tengah tinggi giginya. */
export function toothedCircle(radius: number, teeth: number, toothHeight = 0.065) {
  const [root, tip] = [radius - toothHeight * 0.46, radius + toothHeight * 0.54];
  const profile = [[0, root], [0.12, root], [0.35, tip], [0.65, tip], [0.88, root]];
  return around(teeth).flatMap((start) =>
    profile.map(([offset, reach]) => {
      const angle = start + (offset / teeth) * TAU;
      return new Vector2(Math.cos(angle) * reach, Math.sin(angle) * reach);
    }),
  );
}

/** Roda bergigi, misalnya gir rantai dan gigi transmisi. */
export function toothedWheel(radius: number, teeth: number, hole: number, toothHeight?: number) {
  const shape = new Shape(toothedCircle(radius, teeth, toothHeight));
  shape.holes.push(circleHole([0, 0], hole, 28));
  return shape;
}

/** Menebalkan bentuk datar dari `from` sampai `to` searah sumbu z, termasuk tepi miringnya. */
export function plate(shape: Shape | Shape[], from: number, to: number, bevel = 0.015, curveSegments = 6) {
  return new ExtrudeGeometry(shape, {
    depth: to - from - bevel * 2,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments,
  }).translate(0, 0, from + bevel);
}

/** Benda putar. Tiap titik berisi [jari-jari, posisi z], urut dari z terkecil supaya sisi luarnya terlihat. */
export function turned(profile: Point[], segments = 48) {
  const geometry = new LatheGeometry(
    profile.map(([radius, z]) => new Vector2(radius, z)),
    segments,
  ).rotateX(Math.PI / 2);
  spreadTexture(geometry, profile);
  return geometry;
}

/** Tekstur mengikuti panjang permukaan, supaya butiran logamnya tidak tertarik menjadi garis. */
function spreadTexture(geometry: LatheGeometry, profile: Point[]) {
  const distances = [0];
  for (let i = 1; i < profile.length; i++) {
    const [radius, z] = profile[i];
    const [lastRadius, lastZ] = profile[i - 1];
    distances.push(distances[i - 1] + Math.hypot(radius - lastRadius, z - lastZ));
  }
  const around = Math.ceil(TAU * Math.max(...profile.map(([radius]) => radius)) * 0.7);
  const uv = geometry.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * around, distances[i % profile.length]);
  }
}

/** Ulir digambar sebagai gerigi rapat, cukup untuk dikenali sebagai baut. */
export function threadProfile(radius: number, from: number, to: number, pitch = 0.03): Point[] {
  const count = Math.round(Math.abs(to - from) / pitch);
  const step = (to - from) / count;
  return Array.from({ length: count }, (_, i): Point[] => [
    [radius, from + i * step],
    [radius * 0.82, from + (i + 0.5) * step],
  ]).flat();
}

export function hexagon(radius: number, from: number, to: number) {
  return new CylinderGeometry(radius, radius, to - from, 6)
    .rotateX(Math.PI / 2)
    .translate(0, 0, (from + to) / 2);
}

/** Pita melengkung dari sudut `from` sampai `to`, misalnya kampas rem tromol. */
export function arcBand(inner: number, outer: number, from: number, to: number) {
  return new Shape()
    .absarc(0, 0, outer, from, to, false)
    .absarc(0, 0, inner, to, from, true)
    .closePath();
}

/** Per ulir sepanjang sumbu z, berpusat di titik nol. */
export function coil(radius: number, length: number, turns: number, wire: number) {
  const steps = Math.round(turns * 22);
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const angle = (i / steps) * turns * TAU;
    return new Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, (i / steps - 0.5) * length);
  });
  return new TubeGeometry(new CatmullRomCurve3(points), steps, wire, 8);
}

/** Batang bulat yang mengikuti titik-titik, misalnya selang, kait per, dan pipa. */
export function tube(points: [number, number, number][], radius: number, segments = 32) {
  const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)));
  return new TubeGeometry(curve, segments, radius, 12);
}

/** Roda yang dilingkari sabuk atau rantai. `x` adalah letak porosnya. */
type Wheel = { x: number; radius: number };

/** Lintasan yang melingkari dua roda. `pointAt` menerima jarak tempuh dari awal lintasan. */
export function pathAround(left: Wheel, right: Wheel) {
  const distance = right.x - left.x;
  const slope = Math.asin((right.radius - left.radius) / distance);
  const straight = Math.sqrt(distance ** 2 - (right.radius - left.radius) ** 2);
  const rightTurn = Math.PI + slope * 2;
  const leftTurn = Math.PI - slope * 2;
  const top = Math.PI / 2 + slope;
  const lengths = [right.radius * rightTurn, straight, left.radius * leftTurn, straight];
  const total = lengths.reduce((sum, length) => sum + length, 0);

  function pointAt(travel: number) {
    let rest = travel;
    let part = 0;
    while (part < 3 && rest > lengths[part]) rest -= lengths[part++];
    const progress = rest / lengths[part];
    const onRight = (angle: number) => ({ angle, x: right.x, radius: right.radius });
    const onLeft = (angle: number) => ({ angle, x: left.x, radius: left.radius });

    if (part === 0) return onRight(-top + rightTurn * progress);
    if (part === 2) return onLeft(top + leftTurn * progress);
    const [from, to] = part === 1 ? [onRight(top), onLeft(top)] : [onLeft(-top), onRight(-top)];
    return {
      angle: from.angle,
      x: from.x + (to.x - from.x) * progress,
      radius: from.radius + (to.radius - from.radius) * progress,
    };
  }

  return { total, pointAt };
}

/**
 * Sabuk atau rantai yang melingkari dua roda. `section` memberi titik-titik penampangnya
 * sebagai [jarak ke luar, posisi z] untuk setiap ruas, jadi gerigi bisa dibuat berselang-seling.
 */
export function loop(left: Wheel, right: Wheel, links: number, section: (link: number) => Point[]) {
  const { total, pointAt } = pathAround(left, right);
  const sections = Array.from({ length: links + 1 }, (_, i) => {
    const { angle, x, radius } = pointAt((i / links) * total);
    return section(i % links).map(
      ([out, z]) =>
        new Vector3(x + Math.cos(angle) * (radius + out), Math.sin(angle) * (radius + out), z),
    );
  });
  return new LoftGeometry(sections);
}

/** Penampang badan di satu titik: letak pusatnya, lalu jaraknya ke atas, ke bawah, dan ke samping. */
export type Station = { at: Point; up: number; down: number; side: number };

const HULL_SIDES = 48;

/**
 * Badan melengkung sepanjang sumbu x yang mengikuti deretan penampang, misalnya jok dan bodi motor.
 * `squareness` 2 menghasilkan penampang lonjong, angka yang lebih besar membuatnya makin kotak.
 * `detail` adalah jumlah irisan di antara dua penampang.
 */
export function hull(stations: Station[], squareness = 2.5, detail = 5) {
  const bend = (value: number) => Math.sign(value) * Math.abs(value) ** (2 / squareness);
  const lines = Array.from({ length: HULL_SIDES }, (_, i) => {
    const angle = (i / HULL_SIDES) * TAU;
    const [height, width] = [bend(Math.sin(angle)), -bend(Math.cos(angle))];
    const points = stations.map(
      ({ at: [x, y], up, down, side }) =>
        new Vector3(x, y + height * (height > 0 ? up : down), width * side),
    );
    return new CatmullRomCurve3(points, false, "catmullrom", 0.5);
  });
  const steps = (stations.length - 1) * detail;
  const sections = Array.from({ length: steps + 1 }, (_, i) =>
    lines.map((line) => line.getPoint(i / steps)),
  );
  return new LoftGeometry(sections, { capStart: true, capEnd: true });
}
