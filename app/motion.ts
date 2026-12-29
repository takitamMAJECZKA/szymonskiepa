import { useEffect } from "react";

export function usePageMotion() {
  useEffect(() => {
    const header = document.querySelector("header")!;
    const links = Array.from(header.querySelectorAll("a"));
    const sections = links.map((link) => document.querySelector(link.hash)!);
    const steps = Array.from(document.querySelectorAll(".process li"));
    let frame = 0;
    let active = -1;
    let current = -1;

    function update() {
      frame = 0;
      const height = window.innerHeight;
      const section = sections.reduce(
        (index, element, i) =>
          element.getBoundingClientRect().top <= height * 0.38 ? i : index,
        0,
      );
      const step = steps.reduce(
        (index, element, i) =>
          element.getBoundingClientRect().top <= height * 0.48 ? i : index,
        0,
      );

      header.classList.toggle("scrolled", window.scrollY > 24);
      if (section !== active) {
        links[active]?.removeAttribute("aria-current");
        links[section].setAttribute("aria-current", "location");
        active = section;
      }
      if (step !== current) {
        steps[current]?.classList.remove("current");
        steps[step]?.classList.add("current");
        current = step;
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("entered");
          entry.target.classList.remove("pending");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -18px 0px" },
    );
    document
      .querySelectorAll(
        ".tag, h2, .photo, .platform, .cues, .cue, .stories article, .process li, .pair p, .compare-tip, .pad .link, .coaching .link, .contact .row, form",
      )
      .forEach((element) => {
        if (!element.closest(".hero, form p")) {
          if (element.getBoundingClientRect().top >= innerHeight)
            element.classList.add("pending");
          observer.observe(element);
        }
      });

    return () => {
      observer.disconnect();
      document
        .querySelectorAll(".pending")
        .forEach((el) => el.classList.remove("pending"));
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
}
