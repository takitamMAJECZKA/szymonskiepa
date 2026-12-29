import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/caveat";
import "./globals.css";

export const metadata: Metadata = {
  title: "Szymon Skiepa | Trener personalny Żagań – Strefa Mocy",
  description:
    "Trening personalny w Żaganiu z Szymonem Skiepą. Poznaj moje podejście do techniki ćwiczeń, planowania treningów i dłuższej współpracy w Strefie Mocy.",
};
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
