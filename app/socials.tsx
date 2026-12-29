import { contact } from "./content";

const profiles = [
  {
    name: "TikTok",
    href: contact.tiktok,
    icon: (
      <path d="M13 2h3.5a5.6 5.6 0 0 0 5.4 5.5V11a9 9 0 0 1-5.4-1.8v6.2A6.7 6.7 0 1 1 9 8.7v3.6a3.15 3.15 0 1 0 4 3.1Z" />
    ),
  },
  {
    name: "Instagram",
    href: contact.instagram,
    icon: (
      <>
        <g fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4.25" />
        </g>
        <circle cx="17.6" cy="6.5" r="1.25" />
      </>
    ),
  },
  {
    name: "Facebook",
    href: contact.facebook,
    icon: (
      <path d="M22.5 12A10.5 10.5 0 1 0 10 22.31V15H7.35v-3H10V9.7c0-2.7 1.6-4.25 4.1-4.25 1 0 2.1.15 2.55.23v2.85h-1.6c-1.35 0-1.65.73-1.65 1.65V12h3.12l-.5 3H13.4v7.4A10.5 10.5 0 0 0 22.5 12Z" />
    ),
  },
];

export function Socials() {
  return (
    <div className="socials" role="group" aria-label="Media społecznościowe">
      {profiles.map(({ name, href, icon }) => {
        const content = (
          <>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
              {icon}
            </svg>
            {name}
          </>
        );
        return href ? (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer">
            {content}
          </a>
        ) : (
          <span key={name} aria-disabled="true" role="link">
            {content}
          </span>
        );
      })}
      {profiles.some(({ href }) => !href) && (
        <div className="social-note">Linki do uzupełnienia</div>
      )}
    </div>
  );
}
