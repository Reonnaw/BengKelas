import { CoverLogo } from "@/components/models/motorcycle/cover-logo";
import { Merged, SurfaceDetails } from "@/components/models/motorcycle/merged";
import { BODYWORK, DETAILS, FRONT_WHEEL_SCALE, OUTPUT_SHAFT, REAR_AXLE_Y, REAR_WHEEL_SCALE, WHEEL, WHEELBASE } from "./bodywork";

/** Bodi, rangka, dan roda motor sport. Sistem yang bisa dipelajari digambar terpisah. */
export function Sport() {
  return (
    <>
      <Merged parts={BODYWORK} />
      <SurfaceDetails parts={DETAILS} />
      <CoverLogo height={0.66} position={[OUTPUT_SHAFT.x - 0.15, OUTPUT_SHAFT.y + 0.02, 1.525]} />
      <Merged parts={WHEEL} scale={FRONT_WHEEL_SCALE} />
      <Merged parts={WHEEL} scale={REAR_WHEEL_SCALE} position={[WHEELBASE, REAR_AXLE_Y, 0]} />
    </>
  );
}
