"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { catchError } from "next/error";
import { type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { LoadingModel } from "@/components/viewer/loading-model";
import { useViewMode } from "@/components/viewer/view-mode";
import motorImage from "@/public/motor-matic.webp";
import { DETAILS } from "./chapter-details";
import { type Chapter, CHAPTERS, SCENES } from "./chapters";

const StoryCanvas = dynamic(() => import("./story-canvas"), {
  ssr: false,
  loading: LoadingModel,
});

function MotorPicture() {
  return (
    <Image
      src={motorImage}
      alt="Motor matic dilihat dari kiri depan"
      sizes="(min-width: 64rem) 60vw, 100vw"
      loading="eager"
      className="ml-auto h-full w-full object-contain p-4 lg:w-3/5"
    />
  );
}

const CanvasBoundary = catchError(MotorPicture);

/** Adegan berganti saat garis awalnya melewati titik ini, dihitung dari atas layar. */
const TRIGGER = 0.7;
/** Kamera mulai bergerak saat adegan berikutnya masuk dari bawah layar, dan sampai saat melewati titik ini. */
const ARRIVED = 0.45;

type StoryProps = { title: string; children: ReactNode };

/** Menggulir halaman berarti menyelam ke rem motor, membongkarnya, lalu keluar lagi. */
export function Story({ title, children }: StoryProps) {
  const chaptersRef = useRef<HTMLDivElement>(null);
  const { sceneIndex, progressRef } = useStoryPosition(chaptersRef);
  const mode = useViewMode();

  return (
    <div className="relative flex flex-col bg-panel lg:block">
      {/* Di laptop, motornya digambar di depan judul dan di belakang teks. */}
      <div
        aria-hidden="true"
        className="pointer-events-none sticky top-0 z-10 h-[43dvh] bg-panel lg:h-dvh lg:bg-transparent"
      >
        <CanvasBoundary>
          {mode === null && <LoadingModel />}
          {mode === "2D" && <MotorPicture />}
          {mode === "3D" && <StoryCanvas scene={SCENES[sceneIndex]} progressRef={progressRef} />}
        </CanvasBoundary>
      </div>
      {/* Di HP, gambarnya berada di antara judul dan teks pembuka. */}
      <div className="contents lg:-mt-[100dvh] lg:block lg:min-h-[calc(100dvh-3.5rem)]">
        <div className="-order-1 mx-auto w-full max-w-6xl px-4 pt-7 pb-2 sm:px-6 lg:pt-12">
          <h1 className="max-w-[6.2em] text-[2.75rem] leading-[0.98] sm:text-[min(4.5rem,17vh)] lg:text-[clamp(3.5rem,min(8.4vw,24vh_-_4rem),7rem)] lg:leading-[0.94]">
            {title}
          </h1>
        </div>
        <div className="relative mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:z-20 lg:pt-8 lg:pb-14">
          <div className="lg:max-w-sm">{children}</div>
        </div>
      </div>
      <div ref={chaptersRef} className="relative mx-auto w-full max-w-6xl px-4 sm:px-6 lg:z-20">
        {CHAPTERS.map((chapter) => (
          <ChapterText
            key={chapter.title}
            chapter={chapter}
            step={sceneIndex - SCENES.indexOf(chapter.scenes[0])}
          />
        ))}
      </div>
    </div>
  );
}

/** `step` adalah urutan adegan di bab ini. Negatif berarti babnya belum mulai. */
function ChapterText({ chapter, step }: { chapter: Chapter; step: number }) {
  const { title, text, length, scenes, detail } = chapter;
  const isActive = step >= 0 && step < scenes.length;
  const Detail = DETAILS[detail];

  return (
    <section className={`${length} lg:w-96`}>
      <div className="sticky top-[46dvh] pb-10 lg:top-[max(1.5rem,24dvh)]">
        <h2 className="text-3xl leading-snug sm:text-4xl">
          <span
            className={`-ml-2 box-decoration-clone px-2 py-0.5 transition-colors duration-300 ${
              isActive ? "bg-active" : ""
            }`}
          >
            {title}
          </span>
        </h2>
        <p className="mt-3 max-w-prose text-lg leading-snug">{text}</p>
        <Detail scenes={scenes} step={step} />
      </div>
    </section>
  );
}

function useStoryPosition(chaptersRef: RefObject<HTMLElement | null>) {
  const [sceneIndex, setSceneIndex] = useState(0);
  /** Urutan adegan dalam pecahan. Nilai 2,5 berarti di tengah perjalanan dari adegan 2 ke adegan 3. */
  const progressRef = useRef(0);

  useEffect(() => {
    function update() {
      const elements = chaptersRef.current?.children;
      if (!elements) return;

      const tops = CHAPTERS.flatMap(({ scenes }, i) => {
        const { top, height } = elements[i].getBoundingClientRect();
        return scenes.map((_, j) => (top + (height * j) / scenes.length) / innerHeight);
      });
      // Adegan pertama milik pembuka, jadi adegan bab dimulai dari urutan kedua.
      setSceneIndex(tops.findLastIndex((top) => top <= TRIGGER) + 1);
      progressRef.current = tops.reduce(
        (sum, top) => sum + Math.min(Math.max((1 - top) / (1 - ARRIVED), 0), 1),
        0,
      );
    }

    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, [chaptersRef]);

  return { sceneIndex, progressRef };
}
