import type { Component } from "../generated/prisma/enums.ts";

export const COMPONENT_LABELS: Record<Component, string> = {
  PAD_PIN: "Pin kampas",
  CALIPER_BOLTS: "Baut kaliper",
  CALIPER_BODY: "Bodi kaliper",
  OUTER_PAD: "Kampas luar",
  INNER_PAD: "Kampas dalam",
  PISTON: "Piston",
  PISTON_SEAL: "Seal piston",
  DISC: "Cakram",
};

export const COMPONENTS = Object.keys(COMPONENT_LABELS) as Component[];
