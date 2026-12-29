"use client";
import { useEffect, useRef } from "react";

export default function Assembly({ hero = false }: { hero?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = host.current!;
    let disposed = false;
    let dispose: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        Promise.all([
          import("./metal"),
          hero
            ? import("./dumbbell").then((m) => m.buildDumbbell)
            : import("./kettlebell").then((m) => m.buildKettlebell),
        ])
          .then(([{ mount }, build]) => {
            if (!disposed) dispose = mount(element, hero, build);
          })
          .catch(() => {
            /* The decorative scene can be omitted if WebGL is unavailable. */
          });
      },
      { rootMargin: "900px" },
    );
    observer.observe(element);
    return () => {
      disposed = true;
      observer.disconnect();
      dispose?.();
    };
  }, [hero]);
  return (
    <div ref={host} className={hero ? "art" : "assembly"} aria-hidden="true" />
  );
}
