import { GROUND_Y } from "@/components/models/scooter/bodywork";

const LINE_WIDTH = 0.42;
const LINE_COLOR = "#f2b705";
const [FRONT, BACK, SIDE] = [-3.1, 22, 4.3];

/** Tiga garis kuning tempat parkir motor yang akan diservis, dalam desimeter. */
const LINES: { at: [x: number, z: number]; size: [x: number, z: number] }[] = [
  { at: [FRONT, 0], size: [LINE_WIDTH, SIDE * 2 + LINE_WIDTH] },
  { at: [(FRONT + BACK) / 2, SIDE], size: [BACK - FRONT, LINE_WIDTH] },
  { at: [(FRONT + BACK) / 2, -SIDE], size: [BACK - FRONT, LINE_WIDTH] },
];

export function FloorLines() {
  return (
    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND_Y, 0]}>
      {LINES.map(({ at: [x, z], size }) => (
        // Digambar paling dulu tanpa mencatat jaraknya, supaya bayangan motor selalu jatuh di atas garis.
        <mesh key={`${x},${z}`} position={[x, -z, 0]} renderOrder={-1}>
          <planeGeometry args={size} />
          <meshBasicMaterial color={LINE_COLOR} toneMapped={false} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Lantai tidak terlihat yang hanya menampilkan bayangan motor. */
export function FloorShadow() {
  return (
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[6, GROUND_Y, 0]}>
      <planeGeometry args={[60, 40]} />
      <shadowMaterial opacity={0.28} depthWrite={false} />
    </mesh>
  );
}
