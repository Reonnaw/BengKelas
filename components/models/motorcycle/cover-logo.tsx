import type { ThreeElements } from "@react-three/fiber";
import { use } from "react";
import { CanvasTexture } from "three";
import { PartLookContext } from "@/components/viewer/finish";
import { LOGO_BOX, LOGO_NUT, LOGO_PLATE_SMALL } from "@/lib/logo";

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

/** Logo dicetak di tutup mesin sisi kiri, seperti merek di motor sungguhan. */
export function CoverLogo({ height, ...mesh }: { height: number } & ThreeElements["mesh"]) {
  // Di motor tembus pandang, logonya akan terlihat melayang di depan part.
  if (use(PartLookContext) === "ghost") return null;

  return (
    <mesh {...mesh}>
      <planeGeometry args={[(height * LOGO_BOX.width) / LOGO_BOX.height, height]} />
      {/* Tidak ikut diterangi, supaya kuningnya tetap sama dengan warna logo. */}
      <meshBasicMaterial map={logoTexture} transparent toneMapped={false} polygonOffset polygonOffsetFactor={-1} />
    </mesh>
  );
}
