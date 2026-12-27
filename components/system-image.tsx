import Image, { type StaticImageData } from "next/image";
import type { MotorId, SystemId } from "@/lib/guide/types";
import cvt from "@/public/2d/cvt.webp";
import doubleClutch from "@/public/2d/kopling-ganda.webp";
import clutch from "@/public/2d/kopling-manual.webp";
import engine from "@/public/2d/mesin.webp";
import chainDrive from "@/public/2d/rantai-dan-gir.webp";
import koplingBrake from "@/public/2d/rem-cakram-kopling.webp";
import manualBrake from "@/public/2d/rem-cakram-manual.webp";
import maticBrake from "@/public/2d/rem-cakram.webp";
import drumBrake from "@/public/2d/rem-tromol.webp";
import gearbox from "@/public/2d/transmisi.webp";

const DISC_BRAKES: Record<MotorId, StaticImageData> = { MATIC: maticBrake, MANUAL: manualBrake, KOPLING: koplingBrake };

const IMAGES: Record<Exclude<SystemId, "DISC_BRAKE">, StaticImageData> = {
  DRUM_BRAKE: drumBrake,
  CVT: cvt,
  ENGINE: engine,
  CLUTCH: clutch,
  DOUBLE_CLUTCH: doubleClutch,
  GEARBOX: gearbox,
  CHAIN_DRIVE: chainDrive,
};

type SystemImageProps = { systemId: SystemId; motorId: MotorId; sizes: string; className: string };

/** Sistem yang sudah diurai. Namanya selalu ditulis di sampingnya, jadi gambarnya tidak perlu keterangan. */
export function SystemImage({ systemId, motorId, ...props }: SystemImageProps) {
  return <Image src={systemId === "DISC_BRAKE" ? DISC_BRAKES[motorId] : IMAGES[systemId]} alt="" {...props} />;
}
