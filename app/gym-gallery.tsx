"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { photos } from "./content";

export function GymGallery() {
  const strip = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const slides = photos.gym;

  function move(direction: number) {
    const track = strip.current!;
    const next = (current + direction + slides.length) % slides.length;
    track.scrollTo({ left: next * track.clientWidth });
  }

  return (
    <div className="gym-gallery" role="group" aria-label="Zdjęcia Strefy Mocy">
      <div
        className="photo gym-strip"
        ref={strip}
        tabIndex={0}
        role="region"
        aria-label="Galeria siłowni"
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          move(event.key === "ArrowRight" ? 1 : -1);
        }}
        onScroll={({ currentTarget: track }) => {
          const index = Math.round(track.scrollLeft / track.clientWidth);
          setCurrent(Math.max(0, Math.min(slides.length - 1, index)));
        }}
      >
        {slides.map(({ src, alt }) => (
          <figure key={src}>
            <Image
              fill
              src={src}
              alt={alt}
              sizes="(max-width:760px) 88vw, 50vw"
            />
          </figure>
        ))}
      </div>
      <div className="gym-controls">
        <div aria-live="polite" aria-atomic="true">
          <span>
            0{current + 1} / 0{slides.length}
          </span>{" "}
          {slides[current].title}
        </div>
        {[-1, 1].map((direction) => (
          <button
            type="button"
            key={direction}
            aria-label={
              direction === 1 ? "Następne zdjęcie" : "Poprzednie zdjęcie"
            }
            onClick={() => move(direction)}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="21"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                d={
                  direction === 1
                    ? "M3 12h18m-7-7 7 7-7 7"
                    : "M21 12H3m7-7-7 7 7 7"
                }
              />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}
