"use client";

import { useThree } from "@react-three/fiber";
import { type Ref, useEffect, useImperativeHandle } from "react";
import { MathUtils, Spherical } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const MIN_DISTANCE = 4;
const MAX_DISTANCE = 14;
/** Batas supaya kamera tidak melewati titik tepat di atas atau di bawah rem. */
const MIN_POLAR_ANGLE = 0.2;
const MAX_POLAR_ANGLE = Math.PI - 0.2;

export type CameraHandle = {
  orbit: (horizontal: number, vertical: number) => void;
  zoom: (factor: number) => void;
};

export function CameraControls({ handleRef }: { handleRef: Ref<CameraHandle> }) {
  const { camera, gl, invalidate } = useThree();

  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement);
    controls.enablePan = false;
    controls.minDistance = MIN_DISTANCE;
    controls.maxDistance = MAX_DISTANCE;
    controls.minPolarAngle = MIN_POLAR_ANGLE;
    controls.maxPolarAngle = MAX_POLAR_ANGLE;
    controls.addEventListener("change", () => invalidate());
    return () => controls.dispose();
  }, [camera, gl, invalidate]);

  useImperativeHandle(
    handleRef,
    () => ({
      orbit(horizontal, vertical) {
        const position = new Spherical().setFromVector3(camera.position);
        position.theta += horizontal;
        position.phi = MathUtils.clamp(position.phi + vertical, MIN_POLAR_ANGLE, MAX_POLAR_ANGLE);
        camera.position.setFromSpherical(position);
        camera.lookAt(0, 0, 0);
        invalidate();
      },
      zoom(factor) {
        camera.position.multiplyScalar(factor).clampLength(MIN_DISTANCE, MAX_DISTANCE);
        invalidate();
      },
    }),
    [camera, invalidate],
  );

  return null;
}
