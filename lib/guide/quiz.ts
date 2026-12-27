export type Question = { answer: string; options: string[] };

const OPTION_COUNT = 4;

/** Satu soal untuk tiap part. Pilihan lainnya diambil dari part di sistem yang sama. */
export function createQuiz(parts: readonly string[]): Question[] {
  return shuffle(parts).map((answer) => {
    const others = shuffle(parts.filter((part) => part !== answer)).slice(0, OPTION_COUNT - 1);
    return { answer, options: shuffle([answer, ...others]) };
  });
}

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
