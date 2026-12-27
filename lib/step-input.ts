import { Component, Diagnosis, Tool } from "../generated/prisma/enums.ts";
import type { StepInput } from "./practice.ts";

/** Memeriksa data dari browser. Mengembalikan null jika bentuknya tidak dikenal. */
export function parseStepInput(value: unknown): StepInput | null {
  if (typeof value !== "object" || value === null || !("type" in value)) return null;

  switch (value.type) {
    case "REMOVE":
    case "INSTALL":
    case "REPLACE":
    case "INSPECT":
      return "component" in value && isOneOf(Component, value.component)
        ? { type: value.type, component: value.component }
        : null;
    case "MEASURE":
      return "component" in value &&
        "tool" in value &&
        isOneOf(Component, value.component) &&
        isOneOf(Tool, value.tool) &&
        "readMm" in value &&
        isReading(value.readMm)
        ? { type: "MEASURE", component: value.component, tool: value.tool, readMm: value.readMm }
        : null;
    case "DIAGNOSE":
      return "diagnosis" in value &&
        "evidence" in value &&
        isOneOf(Diagnosis, value.diagnosis) &&
        Array.isArray(value.evidence) &&
        value.evidence.every((item) => isOneOf(Component, item))
        ? { type: "DIAGNOSE", diagnosis: value.diagnosis, evidence: [...new Set(value.evidence)] }
        : null;
    case "FINISH":
      return { type: "FINISH" };
    default:
      return null;
  }
}

function isReading(value: unknown): value is number | null {
  return value === null || (typeof value === "number" && value >= 0 && value < 100);
}

export function isOneOf<T extends string>(options: Record<string, T>, value: unknown): value is T {
  return typeof value === "string" && Object.hasOwn(options, value);
}
