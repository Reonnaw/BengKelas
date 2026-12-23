"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { type ReactNode, useMemo } from "react";
import { NeutralToneMapping, PMREMGenerator } from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

type StageProps = {
  children: ReactNode;
  /** Jarak terjauh dari titik tengah yang masih mendapat bayangan. */
  shadowReach?: number;
  /** Layar yang lebih rapat dari ini digambar lebih kasar supaya HP tidak berat. */
  maxPixelRatio?: number;
};

/** Kanvas 3D beserta cahaya bengkel. */
export function Stage({ children, shadowReach = 4, maxPixelRatio = 2 }: StageProps) {
  return (
    <Canvas
      shadows="percentage"
      frameloop="demand"
      dpr={[1, maxPixelRatio]}
      camera={{ position: [4, 2.4, 8.5] }}
      gl={{ toneMapping: NeutralToneMapping }}
    >
      <WorkshopReflections />
      <WorkshopLight key={shadowReach} shadowReach={shadowReach} />
      {children}
    </Canvas>
  );
}

function WorkshopReflections() {
  const gl = useThree((three) => three.gl);
  const reflections = useMemo(() => {
    const generator = new PMREMGenerator(gl);
    const { texture } = generator.fromScene(new RoomEnvironment(), 0.03);
    generator.dispose();
    return texture;
  }, [gl]);

  return <primitive attach="environment" object={reflections} />;
}

function WorkshopLight({ shadowReach }: { shadowReach: number }) {
  return (
    <directionalLight
      castShadow
      position={[0.75 * shadowReach, 1.5 * shadowReach, 1.75 * shadowReach]}
      intensity={2.2}
      shadow-mapSize={[1024, 1024]}
      shadow-bias={-0.0005}
      shadow-normalBias={0.005 * shadowReach}
      shadow-camera-left={-shadowReach}
      shadow-camera-right={shadowReach}
      shadow-camera-top={shadowReach}
      shadow-camera-bottom={-shadowReach}
    />
  );
}
