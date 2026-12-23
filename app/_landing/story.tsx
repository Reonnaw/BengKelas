"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { catchError } from "next/error";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { COMPONENT_LABELS } from "@/lib/brake";
import brakeImage from "@/public/rem-depan.webp";
import { type Chapter, CHAPTERS, type Frame, OPENING } from "./chapters";

const StoryCanvas = dynamic(() => import("./story-canvas"), {
  ssr: false,
  loading: () => (
    <p role="status" className="p-4 text-muted">
      Memuat rem 3D...
    </p>
  ),
});

const CanvasBoundary = catchError(function StoryImage() {
  return (
    <Image
      src={brakeImage}
      alt="Rem cakram depan"
      sizes="(min-width: 64rem) 40rem, 100vw"
      loading="eager"
      className="h-full w-full object-contain p-8"
    />
  );
});

/** Bab berganti saat bagian atasnya melewati garis ini, dihitung dari atas layar. */
const TRIGGER = 0.7;

/** Menggulir halaman berarti membongkar rem, dan menggulir balik memasangnya lagi. */
export function Story({ children }: { children: ReactNode }) {
  const chaptersRef = useRef<HTMLDivElement>(null);
  const { chapter, frame } = useStoryPosition(chaptersRef);
  const current = [OPENING, ...CHAPTERS][chapter];

  return (
    <div className="bg-panel">
      <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-[25rem_1fr]">
        <div
          aria-hidden="true"
          className="sticky top-0 z-10 h-[46dvh] bg-panel lg:order-last lg:h-dvh"
        >
          <CanvasBoundary>
            <StoryCanvas
              frame={current.frames[frame]}
              camera={current.camera}
              showsTools={chapter > 0 && Boolean(CHAPTERS[chapter - 1].showsTools)}
            />
          </CanvasBoundary>
        </div>
        <div ref={chaptersRef} className="px-4 sm:px-6">
          <div className="flex min-h-[46dvh] flex-col justify-center pb-10 lg:min-h-[calc(100dvh-3.5rem)] lg:pb-24">
            {children}
          </div>
          {CHAPTERS.map((item, i) => (
            <ChapterText
              key={item.title}
              chapter={item}
              activeFrame={chapter === i + 1 ? item.frames[frame] : null}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ChapterText({ chapter, activeFrame }: { chapter: Chapter; activeFrame: Frame | null }) {
  const { title, text, frames, action } = chapter;
  // Bab dengan banyak keadaan dibuat lebih panjang supaya tiap part sempat terlihat dilepas.
  const height = frames.length > 1 ? "min-h-[130dvh] lg:min-h-[180dvh]" : "min-h-[62dvh] lg:min-h-[90dvh]";

  return (
    <section className={height}>
      <div className="sticky top-[50dvh] pb-10 lg:top-[36dvh]">
        <h2 className="text-2xl leading-snug sm:text-3xl">
          <span
            className={`-ml-2 box-decoration-clone px-2 py-0.5 transition-colors duration-300 ${
              activeFrame ? "bg-active" : ""
            }`}
          >
            {title}
          </span>
        </h2>
        <p className="mt-3 max-w-prose text-lg">{text}</p>
        {action && (
          <p className="mt-3 min-h-6">
            {activeFrame?.selected && (
              <>
                {action}: <strong>{COMPONENT_LABELS[activeFrame.selected].toLowerCase()}</strong>
              </>
            )}
          </p>
        )}
      </div>
    </section>
  );
}

function useStoryPosition(chaptersRef: { current: HTMLElement | null }) {
  const [position, setPosition] = useState({ chapter: 0, frame: 0 });

  useEffect(() => {
    function update() {
      const container = chaptersRef.current;
      if (!container) return;

      const trigger = innerHeight * TRIGGER;
      const boxes = [...container.children].map((element) => element.getBoundingClientRect());
      const chapter = Math.max(0, boxes.findLastIndex(({ top }) => top <= trigger));
      const { top, height } = boxes[chapter];
      const { frames } = [OPENING, ...CHAPTERS][chapter];
      const passed = Math.floor(((trigger - top) / height) * frames.length);
      const frame = Math.min(Math.max(passed, 0), frames.length - 1);

      setPosition((last) =>
        last.chapter === chapter && last.frame === frame ? last : { chapter, frame },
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

  return position;
}
