"use client";

import { type ThreeElements, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { type Group, MathUtils, Vector3 } from "three";

const SPEED = 7;
/** Kanvas hanya digambar saat perlu, jadi jeda antar gambar bisa sangat panjang. */
const MAX_FRAME_SECONDS = 1 / 30;

type MovingPartProps = Omit<ThreeElements["group"], "position" | "ref"> & {
  position: [number, number, number];
  /** Posisi awal sebelum bergeser. Tanpa ini, komponen langsung muncul di `position`. */
  from?: [number, number, number];
};

/** Menggeser komponen ke posisi baru. Langsung berpindah jika pengguna mematikan animasi. */
export function MovingPart({ position: [x, y, z], from, ...props }: MovingPartProps) {
  const groupRef = useRef<Group>(null);
  const [initialPosition] = useState<[number, number, number]>(from ?? [x, y, z]);
  const invalidate = useThree((three) => three.invalidate);

  useEffect(() => invalidate(), [invalidate, x, y, z]);

  useFrame((_, delta) => {
    const position = groupRef.current?.position;
    const target = new Vector3(x, y, z);
    if (!position || position.equals(target)) return;

    const isClose = position.distanceTo(target) < 0.005;
    if (isClose || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      position.copy(target);
    } else {
      const seconds = Math.min(delta, MAX_FRAME_SECONDS);
      position.lerp(target, 1 - MathUtils.damp(1, 0, SPEED, seconds));
    }
    invalidate();
  });

  return <group ref={groupRef} position={initialPosition} {...props} />;
}
