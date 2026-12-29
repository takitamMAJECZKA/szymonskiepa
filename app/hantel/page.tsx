import Home from "../home";

export const metadata = { robots: { index: false, follow: false } };

export default function ForegroundPreview() {
  return <Home foreground />;
}
