"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { photos, stories, type Story } from "./content";

const cues = [
  [
    "Ustawienie",
    "Zanim podniesiesz sztangę, sprawdzamy, jak stoisz i skąd najwygodniej Ci zacząć ruch. Czasem wystarczy podnieść gryf o kilka centymetrów.",
  ],
  [
    "Pierwsza seria",
    "Patrzę, jak prowadzisz sztangę. Jeśli gryf ucieka do przodu, pokazuję Ci, jak poprowadzić go bliżej nóg. Próbujesz jeszcze raz.",
  ],
  [
    "Między seriami",
    "Masz chwilę na łyk wody i złapanie oddechu. Pytam, jak poszła ostatnia seria. Razem decydujemy, czy zmienić ciężar, czy odpocząć trochę dłużej.",
  ],
];

export function Training() {
  const [active, setActive] = useState(0);
  const track = useRef<HTMLElement>(null);

  function selectCue(index: number) {
    setActive(index);
    const section = track.current!;
    const panel = section.firstElementChild as HTMLElement;
    const distance = section.offsetHeight - panel.offsetHeight;
    if (distance <= 0 || getComputedStyle(panel).position !== "sticky") return;

    // Move within the pinned range so the next scroll continues from this cue.
    const inset = parseFloat(getComputedStyle(panel).top);
    const start = window.scrollY + section.getBoundingClientRect().top - inset;
    const target = start + (distance * index) / (cues.length - 1);
    window.scrollTo({ top: target, behavior: "instant" });
  }

  useEffect(() => {
    const section = track.current!;
    const panel = section.firstElementChild as HTMLElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");

    let frame = 0;

    function sync() {
      frame = 0;
      if (reduced.matches) return;
      const distance = section.offsetHeight - panel.offsetHeight;
      if (distance <= 0) return;
      const top = parseFloat(getComputedStyle(panel).top);
      const progress = (top - section.getBoundingClientRect().top) / distance;
      const index = Math.max(
        0,
        Math.min(cues.length - 1, Math.floor(progress * cues.length)),
      );
      setActive(index);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(sync);
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(panel);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      ref={track}
      className="session"
      id="trening"
      aria-labelledby="session-title"
    >
      <div className="training" data-phase={active}>
        <div className="platform">
          <Image
            src={photos.training.src}
            alt={photos.training.alt}
            fill
            sizes="(max-width: 760px) 260vw, 175vw"
          />
        </div>
        <div className="coaching">
          <div className="label tag">Trening personalny</div>
          <h2 id="session-title">
            <span className="line">
              <em>Na sali,</em>
            </span>{" "}
            <span className="line">
              <em>
                jeden na jeden<span>.</span>
              </em>
            </span>
          </h2>
          <div className="cues" role="group" aria-label="Etapy martwego ciągu">
            {cues.map(([name], index) => (
              <button
                type="button"
                key={name}
                aria-pressed={active === index}
                aria-controls="cue"
                onClick={() => selectCue(index)}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="cue" id="cue" aria-live="polite">
            {cues.map(([name, copy], index) => (
              <p key={name} aria-hidden={active !== index}>
                {copy}
              </p>
            ))}
          </div>
          <a className="link" href="#kontakt">
            Zapytaj o pierwszy trening ↗
          </a>
        </div>
      </div>
    </section>
  );
}

function Comparison({ story, index }: { story: Story; index: number }) {
  const [split, setSplit] = useState(50);
  const photo = useRef<HTMLDivElement>(null);
  const manual = useRef(false);

  useEffect(() => {
    const element = photo.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    function update() {
      frame = 0;
      const { top, bottom, height } = element.getBoundingClientRect();
      const viewport = window.innerHeight;
      // Keep a hand-picked split until this comparison leaves the screen.
      if (bottom <= 0 || top >= viewport) manual.current = false;
      if (manual.current) return;
      if (reduced.matches) {
        setSplit(50);
        return;
      }
      const center = (top + height / 2) / viewport;
      const progress = Math.max(0, Math.min(1, (0.86 - center) / 0.54));
      const eased = progress * progress * (3 - 2 * progress);
      setSplit(Math.round((1 - eased) * 1000) / 10);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
    };
  }, []);

  const before = Math.round(split);
  return (
    <article>
      <h3 className="label">Osoba {String(index + 1).padStart(2, "0")}</h3>
      <div className="comparison" ref={photo}>
        {[story.before, story.after].map((src, i) => {
          const label = i ? "Po" : "Przed";
          const visibleWidth = i ? 100 - split : split;
          const alt = i
            ? "Sylwetka po współpracy"
            : "Sylwetka przed współpracą";
          return (
            <figure
              key={label}
              className="exposure"
              style={{
                clipPath: i
                  ? "inset(0 0 0 " + split + "%)"
                  : "inset(0 " + (100 - split) + "% 0 0)",
              }}
            >
              {src ? (
                <Image
                  src={src}
                  fill
                  sizes="(max-width:760px) 88vw, 43vw"
                  alt={alt}
                />
              ) : (
                <div
                  className="missing label"
                  style={{
                    left: (i ? split : 0) + "%",
                    width: visibleWidth + "%",
                    opacity: Math.max(0, Math.min(1, (visibleWidth - 30) / 10)),
                  }}
                >
                  <svg
                    viewBox="0 0 36 36"
                    aria-hidden="true"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="5" width="30" height="26" rx="6" />
                    <circle cx="23" cy="13" r="3" />
                    <path d="M3 25l9-10 10 11 5-5 6 6" />
                  </svg>
                  Miejsce na zdjęcie
                </div>
              )}
              <figcaption
                className="label"
                style={{ opacity: visibleWidth < 29 ? 0 : 1 }}
              >
                {label}
              </figcaption>
            </figure>
          );
        })}
        <input
          className="compare-range"
          type="range"
          min={0}
          max={100}
          step="any"
          value={split}
          onChange={(event) => {
            manual.current = true;
            setSplit(event.currentTarget.valueAsNumber);
          }}
          aria-label={"Porównaj zdjęcia osoby " + (index + 1)}
          aria-valuetext={"Przed " + before + "%, po " + (100 - before) + "%"}
        />
        <div
          aria-hidden="true"
          className="divider"
          style={{ "--split": split + "%" } as CSSProperties}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="m9 6-6 6 6 6m6-12 6 6-6 6" />
          </svg>
        </div>
      </div>
      {story.description && <p>{story.description}</p>}
      {story.duration && <p>Czas współpracy: {story.duration}</p>}
      {story.quote && <blockquote>„{story.quote}”</blockquote>}
    </article>
  );
}

export function Gallery() {
  return (
    <div className="stories">
      {stories.map((story, index) => (
        <Comparison key={index} story={story} index={index} />
      ))}
    </div>
  );
}
