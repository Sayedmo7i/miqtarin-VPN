export function Spotlight({
  x,
  y,
  frozen,
}: {
  x: number;
  y: number;
  frozen: boolean;
}) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute overflow-hidden"
      style={{ insetInline: 0, insetBlock: 0 }}
    >
      <div
        className="absolute size-72 rounded-full"
        style={{
          insetInlineStart: "50%",
          insetBlockStart: "42%",
          marginInlineStart: "-9rem",
          marginBlockStart: "-9rem",
          opacity: 0.85,
          transform: frozen ? "translate3d(0, 0, 0)" : `translate3d(${x}px, ${y}px, 0)`,
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--mq-emerald) 16%, transparent), transparent 68%)",
        }}
      />
    </div>
  );
}
