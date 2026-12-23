import {
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  LatheGeometry,
  Path,
  Shape,
  Vector2,
} from "three";

type Point = [x: number, y: number];

const TAU = Math.PI * 2;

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
  return new LatheGeometry(
    profile.map(([radius, z]) => new Vector2(radius, z)),
    segments,
  ).rotateX(Math.PI / 2);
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
