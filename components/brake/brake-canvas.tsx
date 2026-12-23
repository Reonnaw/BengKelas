"use client";

import { Canvas } from "@react-three/fiber";
import { COMPONENTS } from "@/lib/brake";
import { PART_SHAPES } from "./part-shapes";

export default function BrakeCanvas() {
  return (
    <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [4, 2.4, 8.5], fov: 35 }}>
      <hemisphereLight args={["#ffffff", "#8b918e", 2]} />
      <directionalLight position={[4, 6, 8]} intensity={2.5} />
      <directionalLight position={[-6, 2, -6]} intensity={1.5} />
      <group position={[-0.5, 0, 0]}>
        {COMPONENTS.map((component) => {
          const { Shape, color } = PART_SHAPES[component];
          return <Shape key={component} color={color} />;
        })}
      </group>
    </Canvas>
  );
}
