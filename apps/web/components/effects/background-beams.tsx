export function BackgroundBeams() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute h-full w-full"
      style={{ insetInline: 0, insetBlock: 0 }}
      viewBox="0 0 400 220"
      preserveAspectRatio="none"
    >
      <path
        d="M-10 180 C 80 40, 180 40, 410 20"
        fill="none"
        stroke="var(--mq-emerald)"
        strokeOpacity="0.16"
        strokeWidth="1.25"
      />
      <path
        d="M-10 40 C 120 160, 220 20, 410 150"
        fill="none"
        stroke="var(--mq-gold)"
        strokeOpacity="0.14"
        strokeWidth="1.25"
      />
      <path
        d="M40 210 C 140 80, 260 190, 380 30"
        fill="none"
        stroke="var(--mq-canvas)"
        strokeOpacity="0.08"
        strokeWidth="1"
      />
    </svg>
  );
}
