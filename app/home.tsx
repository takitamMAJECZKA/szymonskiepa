import Image from "next/image";
import { contact, navigation, photos, steps } from "./content";
import { Header, ContactForm } from "./interactive";
import { Training, Gallery } from "./training";
import { Socials } from "./socials";
import { GymGallery } from "./gym-gallery";
import Assembly from "./assembly";

function PortraitPlaceholder() {
  return (
    <span className="print-placeholder">
      <svg
        aria-hidden="true"
        viewBox="0 0 110 75"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      >
        <path d="M37 27C35 1 74 1 73 26 72 52 38 51 37 27ZM15 70C24 39 85 39 95 70" />
        <path stroke="var(--gold)" d="m84 15 7-7m-5 16 12-1M26 26l-9-5" />
      </svg>
      Tu będzie portret
    </span>
  );
}

function Photo({ photo }: { photo: { src: string; alt: string } }) {
  return (
    <figure className="photo">
      {photo.src ? (
        <Image
          fill
          src={photo.src}
          alt={photo.alt}
          sizes="(max-width: 760px) 100vw, 55vw"
        />
      ) : (
        <>
          <PortraitPlaceholder />
          <figcaption>Ja</figcaption>
        </>
      )}
    </figure>
  );
}

function CoverPrint({ portrait = false }: { portrait?: boolean }) {
  const photo = portrait ? photos.portrait : photos.gym[0];
  return (
    <a
      className={
        portrait ? "cover-print portrait-print" : "cover-print gym-print"
      }
      href={portrait ? "#o-mnie" : "#miejsce"}
      aria-label={
        portrait
          ? "Ja – poznaj Szymona"
          : "Zobacz, gdzie trenujemy w Strefie Mocy"
      }
    >
      {photo.src ? (
        <Image
          src={photo.src}
          width={596}
          height={440}
          sizes="(max-width:760px) 32vw, 20vw"
          alt={photo.alt}
        />
      ) : (
        <PortraitPlaceholder />
      )}
      {portrait ? "Ja" : "Strefa Mocy"}
      <svg
        className="curl"
        aria-hidden="true"
        viewBox="0 0 108 78"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d={
            portrait
              ? "M101 8C92 45 45 52 46 27 47 9 73 22 62 45 55 60 32 67 8 55m17-10L5 54l11 17"
              : "M6 7c17 43 63 39 61 19-1-18-39-5-26 22 8 17 34 20 57 9m-17-8 20 6-10 18"
          }
        />
      </svg>
    </a>
  );
}

export default function Home({ foreground = false }: { foreground?: boolean }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Szymon Skiepa",
    jobTitle: "Trener personalny",
    workLocation: {
      "@type": "Place",
      name: "Strefa Mocy",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Żagań",
        addressCountry: "PL",
      },
    },
  };
  return (
    <>
      <Header />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
        <section className={foreground ? "hero foreground" : "hero"} id="start">
          <h1>
            Szymon <span>Skiepa</span>
          </h1>
          <Assembly hero />
          <div className="intro">
            <p>
              Trener personalny
              <br /> w{" "}
              <strong>
                Żaganiu
                <svg aria-hidden="true" viewBox="0 0 170 15" fill="none">
                  <path
                    d="M3 12Q74 -2 167 6Q126 6 55 13"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </strong>
            </p>
            <a className="button" href="#kontakt">
              Napisz do mnie <b aria-hidden="true">↗</b>
            </a>
          </div>
          <CoverPrint portrait />
          <CoverPrint />
          <a className="scroll-link" href="#o-mnie" aria-label="Poznaj mnie">
            <svg
              aria-hidden="true"
              viewBox="0 0 32 32"
              width="26"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 4v23M6 17l10 10 10-10" />
            </svg>
          </a>
        </section>
        <section className="pair pad" id="o-mnie">
          <Photo photo={photos.portrait} />
          <div>
            <div className="label tag">O mnie</div>
            <h2>
              <span className="line">
                <em>Zaczynamy</em>
              </span>{" "}
              <span className="line">
                <em>
                  od <mark>rozmowy.</mark>
                </em>
              </span>
            </h2>
            <p>
              Cześć, tu Szymon. Prowadzę treningi personalne w Strefie Mocy w
              Żaganiu.
            </p>
            <p>
              Co chcesz zmienić? Ile czasu w tygodniu masz dla siebie? Od tego
              zaczniemy. Potem dobierzemy ćwiczenia i przejdziemy przez nie
              razem, krok po kroku.
            </p>
            <a className="link" href="#trening">
              Jak wygląda trening? ↘
            </a>
            <Socials />
          </div>
        </section>
        <Training />
        <section className="pad results" id="metamorfozy">
          <div className="label tag">Przemiany</div>
          <h2>
            Postępy <mark>podopiecznych.</mark>
          </h2>
          <p className="compare-tip">
            Przewijaj stronę lub przeciągnij linię, żeby porównać zdjęcia.
          </p>
          <Gallery />
        </section>
        <section className="pad process" id="wspolpraca">
          <div className="sticky">
            <div className="label tag">Współpraca</div>
            <h2>
              <span className="line">
                <em>Twój plan,</em>
              </span>{" "}
              <span className="line">
                <em>
                  Twoje <mark>tempo.</mark>
                </em>
              </span>
            </h2>
            <Assembly />
          </div>
          <ol>
            {steps.map(([title, copy], i) => (
              <li key={title}>
                <small>0{i + 1}</small>
                <h3>{title}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="pad pair gym" id="miejsce">
          <div>
            <div className="label tag">Gdzie ćwiczymy?</div>
            <h2>
              Strefa <mark>Mocy.</mark>
            </h2>
            <p>
              Tu spotykamy się na treningach. Jeśli to Twoja pierwsza wizyta,
              zaczniemy od poznania sali i ustawienia sprzętu pod Ciebie.
            </p>
            <a className="link" href={contact.map}>
              Zobacz na mapie ↗
            </a>
          </div>
          <GymGallery />
        </section>
        <section className="pad contact" id="kontakt">
          <div className="label tag">Kontakt</div>
          <div className="contact-heading">
            <h2>
              <span className="line">
                <em>
                  Porozmawiajmy<span>.</span>
                </em>
              </span>
            </h2>
            <a
              className="contact-arrow"
              href="#imie"
              aria-label="Przejdź do formularza kontaktowego"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 64 64"
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
              >
                <path d="M10 10 54 54M12 54H54V12" />
              </svg>
            </a>
          </div>
          <div className="pair">
            <div>
              <p>
                Napisz, nad czym chcesz popracować. Możesz też po prostu zapytać
                o pierwszy trening w Żaganiu.
              </p>
              {[
                ["Telefon", contact.phone, "tel:" + contact.phone],
                ["E-mail", contact.email, "mailto:" + contact.email],
                [
                  "Instagram",
                  contact.instagram && "Profil ↗",
                  contact.instagram,
                ],
                ["Strefa Mocy", "Żagań ↗", contact.map],
              ].map(([label, value, href]) => (
                <div className="row" key={label}>
                  {label}
                  {value ? (
                    <a href={href}>{value}</a>
                  ) : (
                    <em>Do uzupełnienia</em>
                  )}
                </div>
              ))}
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="footer-grid">
          <div className="signature">
            <a href="#start">Szymon Skiepa</a>
            <div>Trener personalny w Żaganiu</div>
            <a href={contact.map}>Strefa Mocy ↗</a>
          </div>
          <div role="navigation" aria-label="Nawigacja w stopce">
            <div className="label">Na stronie</div>
            <div className="footer-links">
              {[...navigation, ["kontakt", "Kontakt"]].map(([id, name]) => (
                <a key={id} href={"#" + id}>
                  {name}
                </a>
              ))}
            </div>
          </div>
          <div>
            <div className="label">Znajdź mnie</div>
            <Socials />
          </div>
        </div>
        <div className="end">
          © 2026 Szymon Skiepa
          <a href="#start">
            Na górę <span aria-hidden="true">↑</span>
          </a>
        </div>
      </footer>
    </>
  );
}
