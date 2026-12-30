export function ArrowIcon({
  direction = "up-right",
}: {
  direction?: "up-right" | "up" | "down-right";
}) {
  const paths = {
    "up-right": "M5 11 11 5M5 5h6v6",
    up: "M8 13V3m-4 4 4-4 4 4",
    "down-right": "m5 5 6 6M5 11h6V5",
  };

  return (
    <svg
      className="arrow-icon"
      aria-hidden="true"
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[direction]} />
    </svg>
  );
}
