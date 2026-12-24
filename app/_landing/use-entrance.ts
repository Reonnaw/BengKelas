import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useRef } from "react";
import type { Group } from "three";
import { WHEEL_RADIUS } from "@/components/models/motorcycle/shapes";
import { DISC_BRAKE_PLACE } from "@/components/models/scooter/systems";

/** Motor mulai dari luar sisi kanan layar. */
const DISTANCE = 44;
const BRAKING_SECONDS = 1.9;
const SETTLING_SECONDS = 1.2;
/** Sudut menunduk saat mengerem, dalam radian. */
const DIVE = 0.014;
const TURNING_PARTS = ["front-wheel", "rear-wheel", "DISC"];

/** Motor masuk dari kanan, mengerem di garis kuning, menunduk sedikit, lalu diam. */
export function useEntrance(motorRef: RefObject<Group | null>) {
  /** Halaman yang dibuka dari tengah atau tanpa animasi langsung memperlihatkan motor yang sudah parkir. */
  const secondsRef = useRef<number | null>(null);
  const invalidate = useThree((three) => three.invalidate);

  useFrame((_, delta) => {
    const motor = motorRef.current;
    if (!motor) return;

    if (secondsRef.current === null) {
      const isParked = scrollY > innerHeight / 2 || matchMedia("(prefers-reduced-motion: reduce)").matches;
      secondsRef.current = isParked ? BRAKING_SECONDS + SETTLING_SECONDS : 0;
    }
    const seconds = secondsRef.current;
    if (seconds > BRAKING_SECONDS + SETTLING_SECONDS) return;

    const remaining = distanceLeft(seconds);
    motor.position.x = remaining;
    motor.rotation.z = diveAngle(seconds);
    for (const name of TURNING_PARTS) {
      motor.getObjectByName(name)?.rotation.set(0, 0, (-remaining * DISC_BRAKE_PLACE.scale) / WHEEL_RADIUS);
    }
    secondsRef.current += Math.min(delta, 1 / 30);
    invalidate();
  });
}

/** Perlambatan tetap: kecepatannya habis tepat saat motor berhenti. */
function distanceLeft(seconds: number) {
  return DISTANCE * Math.max(0, 1 - seconds / BRAKING_SECONDS) ** 2;
}

/** Garpu tertekan selama mengerem, lalu memantul sekali setelah motor berhenti. */
function diveAngle(seconds: number) {
  if (seconds < BRAKING_SECONDS) return DIVE * Math.min(1, seconds * 3);
  const settling = Math.min(seconds - BRAKING_SECONDS, SETTLING_SECONDS);
  const fade = (1 - settling / SETTLING_SECONDS) ** 3;
  return DIVE * fade * Math.cos(settling * 11);
}
