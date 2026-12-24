import Image, { type StaticImageData } from "next/image";
import type { MotorId } from "@/lib/guide/types";
import koplingImage from "@/public/parkir-kopling.webp";
import manualImage from "@/public/parkir-manual.webp";
import maticImage from "@/public/parkir-matic.webp";

const IMAGES: Record<MotorId, StaticImageData> = {
  MATIC: maticImage,
  MANUAL: manualImage,
  KOPLING: koplingImage,
};

type MotorImageProps = { motorId: MotorId; sizes: string; className: string; preload?: boolean };

/** Motor di garis parkir. Namanya selalu ditulis di sampingnya, jadi gambarnya tidak perlu keterangan. */
export function MotorImage({ motorId, ...props }: MotorImageProps) {
  return <Image src={IMAGES[motorId]} alt="" {...props} />;
}
