"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { type ReactNode, useMemo } from "react";
import { NeutralToneMapping, PMREMGenerator } from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/** Kanvas 3D beserta cahaya bengkel. */
export function Stage({ children }: { children: ReactNode }) {
  return (
    <Canvas
      shadows="percentage"
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ position: [4, 2.4, 8.5] }}
      gl={{ toneMapping: NeutralToneMapping }}
    >
      <WorkshopLight />
      {children}
    </Canvas>
  );
}

function WorkshopLight() {
  const gl = useThree((three) => three.gl);
  const reflections = useMemo(() => {
    const generator = new PMREMGenerator(gl);
    const { texture } = generator.fromScene(new RoomEnvironment(), 0.03);
    generator.dispose();
    return texture;
  }, [gl]);

  return (
    <>
      <primitive attach="environment" object={reflections} />
      <directionalLight
        castShadow
        position={[3, 6, 7]}
        intensity={2.2}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
      />
    </>
  );
}
