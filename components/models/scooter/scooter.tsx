import { use } from "react";
import { CanvasTexture } from "three";
import { WHEEL } from "@/components/models/motorcycle/shapes";
import { PartLookContext, Solid } from "@/components/viewer/finish";
import { LATHE_SIDE } from "@/components/viewer/geometry";
import { LOGO_BOX, LOGO_NUT, LOGO_PLATE_SMALL } from "@/lib/logo";
import { BODYWORK, CRANK_X, DRIVEN_X, REAR_AXLE_Y, REAR_WHEEL_SCALE, WHEELBASE } from "./bodywork";

/** Logo dicetak di tutup CVT, seperti merek di motor sungguhan. */
function createLogoTexture() {
  const pixelsPerUnit = 6;
  const canvas = document.createElement("canvas");
  canvas.width = LOGO_BOX.width * pixelsPerUnit;
  canvas.height = LOGO_BOX.height * pixelsPerUnit;
  const context = canvas.getContext("2d");
  if (context) {
    context.scale(pixelsPerUnit, pixelsPerUnit);
    context.fillStyle = "#c9cecb";
    context.fill(new Path2D(LOGO_PLATE_SMALL), "evenodd");
    context.fillStyle = "#f2b705";
    context.fill(new Path2D(LOGO_NUT));
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = "srgb";
  texture.anisotropy = 8;
  return texture;
}

const logoTexture = createLogoTexture();
const LOGO_HEIGHT = 1;

function CvtCoverLogo() {
  // Di motor tembus pandang, logonya akan terlihat melayang di depan part.
  if (use(PartLookContext) === "ghost") return null;

  return (
    <mesh position={[(CRANK_X + DRIVEN_X) / 2, 0.27, 1.925]}>
      <planeGeometry args={[(LOGO_HEIGHT * LOGO_BOX.width) / LOGO_BOX.height, LOGO_HEIGHT]} />
      {/* Tidak ikut diterangi, supaya kuningnya tetap sama dengan warna logo. */}
      <meshBasicMaterial map={logoTexture} transparent toneMapped={false} polygonOffset polygonOffsetFactor={-1} />
    </mesh>
  );
}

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
      <CvtCoverLogo />
      <group name="front-wheel">
        <Wheel />
      </group>
      <group name="rear-wheel" position={[WHEELBASE, REAR_AXLE_Y, 0]} scale={[REAR_WHEEL_SCALE, REAR_WHEEL_SCALE, 1.12]}>
        <Wheel />
      </group>
    </>
  );
}
