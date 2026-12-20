// The scattered squares from the logo, reused as the site's one decorative device.
const squares = [
  [52, 8, 14, "a"],
  [30, 22, 10, "b"],
  [60, 34, 22, "c"],
  [8, 40, 8, "a"],
  [36, 50, 14, "c"],
  [70, 70, 12, "a"],
  [18, 72, 10, "b"],
  [46, 84, 8, "c"],
] as const;

export function Pixels({ className = "", colors }: { className?: string; colors: { a: string; b: string; c: string } }) {
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" className={className}>
      {squares.map(([x, y, size, tone], i) => (
        <rect
          key={i}
          x={x}
          y={y}
          width={size}
          height={size}
          fill={colors[tone]}
          className="pixel"
          style={{ animationDelay: `${120 + i * 60}ms` }}
        />
      ))}
    </svg>
  );
}
