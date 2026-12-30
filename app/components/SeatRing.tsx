const TAU = Math.PI * 2;
const FIRST_SEAT = 3;

const at = (radius: number, angle: number) =>
  `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`;

function chair(angle: number, half: number) {
  const from = angle + half;
  const to = angle - half;
  return `M${at(80, from)}L${at(91, from)}A91 91 0 0 0 ${at(91, to)}L${at(80, to)}Z`;
}

export function SeatRing({
  cap,
  seated,
  filled = seated,
  votes = 0,
  className = "",
}: {
  cap: number;
  seated: number;
  filled?: number;
  votes?: number;
  className?: string;
}) {
  const pitch = TAU / cap;
  return (
    <svg viewBox="-94 -94 188 188" className={`seat-ring ${className}`} aria-hidden="true">
      <circle r="63" className="seat-ring-table" />
      {Array.from({ length: cap }, (_, i) => {
        const angle = -(i + FIRST_SEAT) * pitch;
        return (
          <g key={i} data-state={i < seated ? "taken" : i < filled ? "example" : "open"}>
            <path d={chair(angle, pitch * 0.34)} className="seat-ring-chair" />
            {i < votes && (
              <rect
                x="58.5"
                y="-3.2"
                width="9"
                height="6.4"
                transform={`rotate(${((angle * 360) / TAU).toFixed(2)})`}
                className="seat-ring-vote"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
