"use client";

import { useThree } from "@react-three/fiber";
import { type Ref, useEffect, useImperativeHandle, useLayoutEffect } from "react";
import { MathUtils, PerspectiveCamera, Spherical } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const FIELD_OF_VIEW = 32;
/** Lebar dibanding tinggi kanvas terkecil yang masih memuat semua komponen yang dilepas. */
const MIN_ASPECT = 1.25;
const MIN_DISTANCE = 4;
const MAX_DISTANCE = 14;
/** Batas supaya kamera tidak melewati titik tepat di atas atau di bawah rem. */
const MIN_POLAR_ANGLE = 0.2;
const MAX_POLAR_ANGLE = Math.PI - 0.2;

export type CameraHandle = {
  orbit: (horizontal: number, vertical: number) => void;
  zoom: (factor: number) => void;
};

/** Melebarkan sudut pandang di layar sempit supaya semua komponen tetap terlihat. */
export function useFittedView() {
  const { camera, invalidate, size } = useThree();

  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;

    const widening = Math.max(1, (MIN_ASPECT * size.height) / size.width);
    const halfAngle = Math.atan(Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2)) * widening);
    camera.setFocalLength(camera.getFilmHeight() / (2 * Math.tan(halfAngle)));
    invalidate();
  }, [camera, invalidate, size]);
}

export function CameraControls({ handleRef }: { handleRef: Ref<CameraHandle> }) {
  const { camera, gl, invalidate } = useThree();
  useFittedView();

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
