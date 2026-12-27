"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckIcon, CrossIcon } from "@/components/icons";
import { createQuiz, type Question } from "@/lib/guide/quiz";

type QuizPart = { label: string; role: string; path: string };
type QuizProps = { parts: Record<string, QuizPart> };

/** Soal dibuat dari penjelasan part, jadi part baru otomatis ikut ditanyakan. */
export function Quiz({ parts }: QuizProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [current, setCurrent] = useState(0);

  function start() {
    setQuestions(createQuiz(Object.keys(parts)));
    setAnswers([]);
    setCurrent(0);
  }

  if (questions.length === 0) {
    return (
      <>
        <p className="mt-1">{Object.keys(parts).length} soal tentang tugas tiap part. Tidak perlu akun.</p>
        <button type="button" className="btn btn-secondary mt-3" onClick={start}>
          Mulai kuis
        </button>
      </>
    );
  }

  if (current === questions.length) {
    const missed = questions.filter(({ answer }, i) => answers[i] !== answer);
    return (
      <div role="status">
        <p className="mt-1 font-heading text-3xl font-semibold tabular-nums">
          {questions.length - missed.length} dari {questions.length} benar
        </p>
        {missed.length > 0 && (
          <>
            <p className="mt-2">Baca lagi part yang belum tepat:</p>
            <ul className="flex flex-wrap gap-x-5">
              {missed.map(({ answer }) => (
                <li key={answer}>
                  <Link href={parts[answer].path} scroll={false} className="link inline-flex min-h-11 items-center">
                    {parts[answer].label}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        <button type="button" className="btn btn-secondary mt-3" onClick={start}>
          Ulangi kuis
        </button>
      </div>
    );
  }

  const { answer, options } = questions[current];
  const chosen = answers.at(current);

  return (
    <>
      <p className="mt-1 text-muted tabular-nums">
        Soal {current + 1} dari {questions.length}. Part mana yang tugasnya begini?
      </p>
      <p className="mt-2 text-lg">{parts[answer].role}</p>
      <ul className="mt-3 border-t border-line">
        {options.map((option) => (
          <li key={option} className="border-b border-line">
            <button
              type="button"
              disabled={chosen !== undefined}
              className={`flex min-h-12 w-full items-center justify-between gap-3 px-3 text-left font-semibold -outline-offset-3 enabled:cursor-pointer enabled:hover:bg-panel ${
                option === chosen ? "bg-panel" : ""
              }`}
              onClick={() => setAnswers([...answers, option])}
            >
              {parts[option].label}
              {chosen !== undefined && option === answer && <Mark isCorrect />}
              {option === chosen && option !== answer && <Mark isCorrect={false} />}
            </button>
          </li>
        ))}
      </ul>
      <div role="status">
        {chosen !== undefined && (
          <p className="mt-3 font-semibold">
            {chosen === answer ? "Benar." : `Belum tepat. Jawabannya ${parts[answer].label}.`}
          </p>
        )}
      </div>
      {chosen !== undefined && (
        <button type="button" className="btn btn-primary mt-3" onClick={() => setCurrent(current + 1)}>
          {current + 1 === questions.length ? "Lihat hasil" : "Soal berikutnya"}
        </button>
      )}
    </>
  );
}

function Mark({ isCorrect }: { isCorrect: boolean }) {
  return (
    <span className={`flex items-center gap-1 ${isCorrect ? "text-correct" : "text-wrong"}`}>
      {isCorrect ? <CheckIcon /> : <CrossIcon />}
      {isCorrect ? "Benar" : "Salah"}
    </span>
  );
}
