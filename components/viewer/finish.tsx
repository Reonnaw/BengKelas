import type { ThreeElements } from "@react-three/fiber";
import { createContext, use } from "react";
import { CanvasTexture, RepeatWrapping, type Side } from "three";

/** Tampilan satu komponen. `ghost` membuatnya tembus pandang supaya komponen di dalamnya terlihat. */
export type PartLook = "normal" | "selected" | "ghost";

export const PartLookContext = createContext<PartLook>("normal");

const SELECTED_COLOR = "#f2b705";
/** Separuh kuningnya menyala sendiri, supaya tetap terbaca kuning di sisi yang gelap. */
const SELECTED_SHADE = "#856300";

/** Butiran halus supaya logam cor dan kampas tidak terlihat seperti plastik. */
function createGrainTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    const image = context.createImageData(size, size);
    for (let i = 0; i < image.data.length; i += 4) {
      const shade = 130 + Math.random() * 125;
      image.data.set([shade, shade, shade, 255], i);
    }
    context.putImageData(image, 0, 0);
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

/** Garis melingkar bekas gesekan kampas di permukaan cakram. Di cakram yang aus, sebagian garisnya menjadi alur. */
function createBrushedTexture(discRadius: number, isWorn = false) {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#d6d6d6";
    context.fillRect(0, 0, size, size);
    for (let radius = 0; radius < size / 2; radius += 1.5) {
      const shade = Math.round(150 + Math.random() * 105);
      context.strokeStyle = `rgba(${shade}, ${shade}, ${shade}, 0.4)`;
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(size / 2, size / 2, radius, 0, Math.PI * 2);
      context.stroke();
    }
    if (isWorn) {
      for (let radius = size * 0.32; radius < size / 2; radius += 9 + Math.random() * 12) {
        context.strokeStyle = "#5c5c5c";
        context.lineWidth = 2 + Math.random() * 4;
        context.beginPath();
        context.arc(size / 2, size / 2, radius, 0, Math.PI * 2);
        context.stroke();
      }
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.repeat.set(1 / (discRadius * 2), 1 / (discRadius * 2));
  texture.offset.set(0.5, 0.5);
  texture.anisotropy = 4;
  return texture;
}

/** Alur ban miring ke dua arah, seperti anak panah yang mengikuti putaran roda. */
function createTreadTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, size, size);
    context.strokeStyle = "#4a4a4a";
    context.lineWidth = 11;
    for (const x of [-64, 0, 64, 128, 192, 256, 320]) {
      context.beginPath();
      context.moveTo(x + 40, 116);
      context.quadraticCurveTo(x - 4, 84, x - 34, 0);
      context.moveTo(x + 72, 140);
      context.quadraticCurveTo(x + 28, 172, x - 2, 256);
      context.stroke();
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.anisotropy = 4;
  texture.repeat.set(1, 1.18);
  return texture;
}

const grain = createGrainTexture();
const tread = createTreadTexture();
const brushed = createBrushedTexture(1.6);
const scored = createBrushedTexture(1.6, true);

/** Selain karat, semua bahan memakai abu netral. Bedanya hanya di kilap dan tekstur. */
const FINISHES = {
  castMetal: { color: "#a6a8a7", metalness: 0.7, roughness: 0.5, bumpMap: grain, bumpScale: 0.6 },
  brushedMetal: { color: "#e2e4e3", metalness: 0.75, roughness: 0.55, roughnessMap: brushed, map: brushed },
  scoredMetal: { color: "#c4c6c5", metalness: 0.6, roughness: 0.7, map: scored, bumpMap: scored, bumpScale: 5 },
  rust: { color: "#54392a", metalness: 0.15, roughness: 1, bumpMap: grain, bumpScale: 4 },
  driedRubber: { color: "#6b6d6c", metalness: 0, roughness: 1, bumpMap: grain, bumpScale: 3 },
  steel: { color: "#8f9190", metalness: 0.85, roughness: 0.35 },
  darkSteel: { color: "#565857", metalness: 0.7, roughness: 0.45 },
  chrome: { color: "#e6e9e8", metalness: 1, roughness: 0.14 },
  rubber: { color: "#2a2b2b", metalness: 0, roughness: 0.8 },
  tyre: { color: "#343636", metalness: 0, roughness: 0.85, map: tread, bumpMap: tread, bumpScale: 6 },
  seat: { color: "#262827", metalness: 0, roughness: 0.78 },
  ceramic: { color: "#f2f3f2", metalness: 0, roughness: 0.25 },
  paint: { color: "#a9aeab", metalness: 0.62, roughness: 0.3 },
  graphite: { color: "#3b3f3d", metalness: 0.5, roughness: 0.28 },
  plastic: { color: "#2b2d2c", metalness: 0, roughness: 0.72 },
  glass: { color: "#1c1f1e", metalness: 0.3, roughness: 0.06 },
  lens: { color: "#a0a6a3", metalness: 0.75, roughness: 0.18 },
  friction: { color: "#4b4c4c", metalness: 0.05, roughness: 1, bumpMap: grain, bumpScale: 2 },
} as const;

export type Finish = keyof typeof FINISHES;

type SolidProps = ThreeElements["mesh"] & { finish: Finish; flatShading?: boolean; side?: Side };

/** Satu benda padat dengan bahan yang mengikuti tampilan komponennya. */
export function Solid({ finish, flatShading, side, ...mesh }: SolidProps) {
  const look = use(PartLookContext);
  const shared = { flatShading, side };

  return (
    <mesh castShadow={look !== "ghost"} receiveShadow={look !== "ghost"} {...mesh}>
      {look === "selected" && (
        <meshStandardMaterial
          {...shared}
          color={SELECTED_SHADE}
          emissive={SELECTED_COLOR}
          emissiveIntensity={0.42}
          roughness={0.8}
          envMapIntensity={0.35}
          toneMapped={false}
        />
      )}
      {look === "ghost" && (
        <meshStandardMaterial {...shared} color="#8b918e" transparent opacity={0.17} depthWrite={false} />
      )}
      {look === "normal" && <meshStandardMaterial {...shared} {...FINISHES[finish]} />}
    </mesh>
  );
}
