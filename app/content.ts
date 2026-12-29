export const contact = {
  phone: "",
  email: "",
  // Pełne adresy profili, wspólne dla sekcji o mnie i stopki.
  tiktok: "",
  instagram: "",
  facebook: "",
  map: "https://www.google.com/maps/search/?api=1&query=Strefa+Mocy+%C5%BBaga%C5%84",
};

export const navigation = [
  ["o-mnie", "O mnie"],
  ["trening", "Trening"],
  ["metamorfozy", "Przemiany"],
  ["wspolpraca", "Współpraca"],
  ["miejsce", "Miejsce"],
];

export const photos = {
  training: {
    src: "/trening-woda.webp",
    alt: "Mężczyzna wykonuje martwy ciąg ze sztangą. Obok stoi butelka wody z żółtą zakrętką.",
  },
  portrait: { src: "", alt: "Portret Szymona na siłowni" },
  gym: [
    {
      src: "/strefa-mocy-cardio.png",
      title: "Strefa cardio",
      alt: "Rząd bieżni i orbitreków w Strefie Mocy w Żaganiu",
    },
    {
      src: "/strefa-mocy.png",
      title: "Sala treningowa",
      alt: "Maszyny do treningu siłowego i ławki w Strefie Mocy",
    },
    {
      src: "/strefa-mocy-wejscie.png",
      title: "Wejście do klubu",
      alt: "Podświetlony szyld Strefy Mocy nad wejściem do klubu wieczorem",
    },
  ],
};

export type Story = {
  before: string;
  after: string;
  description?: string;
  duration?: string;
  quote?: string;
};
export const stories: Story[] = [
  { before: "", after: "" },
  { before: "", after: "" },
];

export const steps = [
  [
    "Wybieramy cel",
    "Co chcesz robić swobodniej za kilka miesięcy? Ustalamy, po czym poznasz zmianę i ile czasu możesz przeznaczyć na trening.",
  ],
  [
    "Budujemy regularność",
    "Układamy tydzień tak, żeby dało się wracać na salę. Powtarzamy wybrane ćwiczenia i krok po kroku dopracowujemy ruch.",
  ],
  [
    "Sprawdzamy postępy",
    "Porównujemy serie, ciężar i jakość ruchu. Czasem o postępie najlepiej świadczy to, że ten sam ciężar prowadzisz już pewnie.",
  ],
  [
    "Korygujemy plan",
    "Rozmawiamy o tym, co działa, a co sprawia trudność. W zależności od potrzeb zmieniamy ćwiczenia, obciążenie lub tempo pracy.",
  ],
];
