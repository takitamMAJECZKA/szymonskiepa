"use client";
import { ArrowIcon } from "./arrow-icon";
import { useEffect, useRef, useState } from "react";
import { usePageMotion } from "./motion";

import { contact, navigation } from "./content";

export function Header() {
  usePageMotion();
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const desktop = matchMedia("(min-width: 761px)");
    const close = () => setOpen(false);
    const content =
      document.querySelectorAll<HTMLElement>("main, .site-footer");
    content.forEach((element) => {
      element.inert = true;
    });
    desktop.addEventListener("change", close);
    const frame = requestAnimationFrame(() => {
      bar.current?.querySelector("nav")?.scrollTo(0, 0);
      bar.current
        ?.querySelector<HTMLElement>("nav a")
        ?.focus({ preventScroll: true });
    });
    return () => {
      cancelAnimationFrame(frame);
      content.forEach((element) => {
        element.inert = false;
      });
      desktop.removeEventListener("change", close);
    };
  }, [open]);
  return (
    <header
      ref={bar}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <a
        href="#start"
        onClick={() => setOpen(false)}
        aria-label="Szymon Skiepa – początek"
        className="logo"
      >
        <svg
          aria-hidden="true"
          width="86"
          height="38"
          viewBox="0 0 86 38"
          fill="currentColor"
        >
          {[0, 38].map((x) => (
            <path
              key={x}
              transform={"translate(" + x + " 0)"}
              d="M16 1H49L42 10H20L18 14H39L42 18L31 36H0L7 27H27L29 23H8L5 19Z"
            />
          ))}
        </svg>
      </a>
      <nav
        id="menu"
        className={open ? "open" : ""}
        aria-label="Nawigacja główna"
      >
        {navigation.map(([id, name], index) => (
          <a key={id} href={"#" + id} onClick={() => setOpen(false)}>
            <span aria-hidden="true">0{index + 1}</span>
            {name}
            <ArrowIcon />
          </a>
        ))}
        <div className="menu-signature label">
          Szymon Skiepa <i /> Żagań
        </div>
      </nav>
      <a className="outline" href="#kontakt" onClick={() => setOpen(false)}>
        Kontakt <ArrowIcon />
      </a>
      <button
        ref={trigger}
        className="toggle"
        aria-expanded={open}
        aria-controls="menu"
        aria-label={open ? "Zamknij menu" : "Otwórz menu"}
        onClick={() => setOpen(!open)}
      >
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>
    </header>
  );
}

export function ContactForm() {
  const [status, setStatus] = useState("");
  return (
    <form
      onChange={() => setStatus("")}
      onSubmit={async (event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const body =
          data.get("message") +
          "\n\n" +
          data.get("name") +
          "\n" +
          data.get("reply");
        if (contact.email) {
          window.location.href =
            "mailto:" +
            contact.email +
            "?subject=Trening%20personalny&body=" +
            encodeURIComponent(body);
          return;
        }
        setStatus("Kopiuję wiadomość…");
        try {
          await navigator.clipboard.writeText(body);
          setStatus(
            "Skopiowano treść do schowka. Wiadomość nie została wysłana.",
          );
        } catch {
          setStatus(
            "Przeglądarka zablokowała kopiowanie. Zaznacz i skopiuj treść ręcznie.",
          );
        }
      }}
    >
      <label>
        Imię
        <input id="imie" name="name" autoComplete="given-name" required />
      </label>
      <label>
        Adres e-mail
        <input name="reply" autoComplete="email" type="email" required />
      </label>
      <label>
        Wiadomość
        <textarea name="message" rows={3} required />
      </label>
      <p>
        {contact.email
          ? "Wiadomość otworzy się w Twojej poczcie."
          : "Wersja pokazowa. Możesz skopiować wiadomość. Wysyłka będzie dostępna po dodaniu adresu trenera."}
      </p>
      <button className="button">
        {contact.email ? "Otwórz w poczcie" : "Kopiuj wiadomość"} <ArrowIcon />
      </button>
      <output>{status}</output>
    </form>
  );
}
