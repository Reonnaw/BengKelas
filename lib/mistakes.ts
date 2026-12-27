import { COMPONENT_LABELS, isReadCorrectly, TOOLS } from "./brake.ts";
import { describeTriedStep, DIAGNOSIS_LABELS, listLabels, replaySteps, type StepRecord } from "./practice.ts";
import { type AnswerKey, findProof, type Score } from "./scoring.ts";

export type Mistake = { aspect: keyof Score; label: string };

/** Kesalahan yang sama selalu ditulis dengan kalimat yang sama, supaya bisa dihitung sekelas. */
export function findMistakes(steps: readonly StepRecord[], key: AnswerKey): Mistake[] {
  const { diagnosis, evidence, readings, replaced } = replaySteps(steps);
  const mistakes: Mistake[] = [];
  const add = (aspect: Mistake["aspect"], label: string) => mistakes.push({ aspect, label });

  const rejected = steps.filter(({ accepted }) => !accepted).map(describeTriedStep);
  for (const tried of new Set(rejected)) add("order", `${tried} sebelum waktunya`);

  for (const { component, correctTool } of key.measurements) {
    const reading = readings.get(component);
    const label = COMPONENT_LABELS[component];
    if (!reading) add("measurement", `${label} tidak diukur`);
    else if (reading.tool !== correctTool) {
      const [used, correct] = [reading.tool, correctTool].map((id) => TOOLS[id].label.toLowerCase());
      add("measurement", `${label} diukur dengan ${used}, bukan ${correct}`);
    } else if (!isReadCorrectly(reading)) {
      add("measurement", `${label} salah dibaca di ${TOOLS[reading.tool].label.toLowerCase()}`);
    }
  }

  // Kalau diagnosisnya salah, bukti dan part yang salah hanya akibatnya.
  if (diagnosis !== key.correctDiagnosis) {
    const chosen = diagnosis ? DIAGNOSIS_LABELS[diagnosis].toLowerCase() : "kerusakan lain";
    add("diagnosis", `${DIAGNOSIS_LABELS[key.correctDiagnosis]} dikira ${chosen}`);
    return mistakes;
  }

  const proof = findProof(key);
  for (const component of evidence.filter((item) => !proof.includes(item))) {
    add("diagnosis", `${COMPONENT_LABELS[component]} dijadikan bukti, padahal masih bagus`);
  }
  for (const component of proof.filter((item) => !evidence.includes(item))) {
    add("diagnosis", `Temuan di ${listLabels([component])} tidak dijadikan bukti`);
  }
  for (const component of [...replaced].filter((item) => !key.partsToReplace.includes(item))) {
    add("parts", `${COMPONENT_LABELS[component]} diganti, padahal masih bagus`);
  }
  for (const component of key.partsToReplace.filter((item) => !replaced.has(item))) {
    add("parts", `${COMPONENT_LABELS[component]} rusak, tetapi tidak diganti`);
  }
  return mistakes;
}

/** Dari kesalahan yang dibuat siswa paling banyak. Siswa yang mengulanginya tetap dihitung sekali. */
export function rankMistakes<Attempt extends { studentId: string; mistakes: Mistake[] }>(
  attempts: readonly Attempt[],
) {
  const byLabel = new Map<string, Mistake & { attempts: Attempt[] }>();
  for (const attempt of attempts) {
    for (const mistake of attempt.mistakes) {
      const entry = byLabel.get(mistake.label) ?? { ...mistake, attempts: [] };
      entry.attempts.push(attempt);
      byLabel.set(mistake.label, entry);
    }
  }
  return [...byLabel.values()]
    .map((entry) => ({
      ...entry,
      studentCount: new Set(entry.attempts.map(({ studentId }) => studentId)).size,
    }))
    .sort((a, b) => b.studentCount - a.studentCount || a.label.localeCompare(b.label, "id"));
}
