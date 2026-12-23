import { Solid } from "@/components/viewer/finish";
import { LATHE_SIDE } from "@/components/viewer/geometry";
import { BODYWORK, REAR_AXLE_Y, REAR_WHEEL_SCALE, WHEEL, WHEELBASE } from "./bodywork";

function Wheel() {
  return WHEEL.map((part) => <Solid key={part.finish} {...part} side={LATHE_SIDE} />);
}

/** Bodi, rangka, dan roda motor matic. Keempat sistemnya digambar terpisah. */
export function Scooter() {
  return (
    <>
      {BODYWORK.map((part) => (
        <Solid key={part.finish} {...part} side={LATHE_SIDE} />
      ))}
      <group name="front-wheel">
        <Wheel />
      </group>
      <group name="rear-wheel" position={[WHEELBASE, REAR_AXLE_Y, 0]} scale={[REAR_WHEEL_SCALE, REAR_WHEEL_SCALE, 1.12]}>
        <Wheel />
      </group>
    </>
  );
}
