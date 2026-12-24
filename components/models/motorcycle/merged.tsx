import type { ThreeElements } from "@react-three/fiber";
import { Solid } from "@/components/viewer/finish";
import { LATHE_SIDE } from "@/components/viewer/geometry";
import type { MergedParts } from "./shapes";

/** Benda yang sudah digabung per bahan, misalnya bodi atau satu roda. */
export function Merged({ parts, ...group }: { parts: MergedParts } & ThreeElements["group"]) {
  return (
    <group {...group}>
      {parts.map((part) => (
        <Solid key={part.finish} {...part} side={LATHE_SIDE} />
      ))}
    </group>
  );
}
