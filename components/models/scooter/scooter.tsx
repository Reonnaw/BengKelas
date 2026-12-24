import { CoverLogo } from "@/components/models/motorcycle/cover-logo";
import { Merged, SurfaceDetails } from "@/components/models/motorcycle/merged";
import { BODYWORK, CRANK_X, DETAILS, DRIVEN_X, REAR_AXLE_Y, REAR_WHEEL_SCALE, WHEEL, WHEELBASE } from "./bodywork";

/** Bodi, rangka, dan roda motor matic. Keempat sistemnya digambar terpisah. */
export function Scooter() {
  return (
    <>
      <Merged parts={BODYWORK} />
      <SurfaceDetails parts={DETAILS} />
      <CoverLogo height={1} position={[(CRANK_X + DRIVEN_X) / 2, 0.27, 1.925]} />
      <Merged parts={WHEEL} name="front-wheel" />
      <Merged
        parts={WHEEL}
        name="rear-wheel"
        position={[WHEELBASE, REAR_AXLE_Y, 0]}
        scale={[REAR_WHEEL_SCALE, REAR_WHEEL_SCALE, 1.12]}
      />
    </>
  );
}
