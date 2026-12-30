"use client";

import { useId, useState } from "react";
import { SeatRing } from "@/app/components/SeatRing";

const votesNeeded = (seated: number) => Math.ceil((2 * seated) / 3);

export default function SeatRegister({
  cap,
  seated,
  names,
  intro,
  children,
}: {
  cap: number;
  seated: number;
  names: string[];
  intro?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const id = useId();
  const first = Math.max(seated, 1);
  const [count, setCount] = useState(seated);
  const votes = votesNeeded(count);
  const example = count !== seated;

  let statement = `With ${count} members seated, ${votes} votes in favour are needed.`;
  if (count === 1) statement = "One member is seated, so its vote decides alone.";
  if (count === 0) statement = "No seat is taken yet.";

  return (
    <div>
      <div className="register">
        {intro && <div className="register-intro">{intro}</div>}
        <div className="register-plan">
          <SeatRing cap={cap} seated={seated} filled={count} votes={example ? votes : 0} />
          <ol className="sr-only">
            {Array.from({ length: cap }, (_, i) => (
              <li key={i}>
                Seat {i + 1}, {i < seated ? (names[i] ?? "taken") : "open"}
              </li>
            ))}
          </ol>
          {count > 0 && (
            <p className="register-count" aria-hidden="true">
              <span className="display">
                {example ? votes : seated} of {example ? count : cap}
              </span>
              {example ? "votes decide" : "seats taken"}
            </p>
          )}
        </div>
        <div className="register-side">
          <div aria-live="polite">
            <p className="display h3">
              {example ? "Example. " : "Today. "}
              {statement}
            </p>
            {!example && seated > 0 && (
              <p className="mt-2 text-muted">
                Every seating made before incorporation goes to the founding General
                Assembly for ratification.
              </p>
            )}
          </div>
          {seated < cap && (
            <div className="register-example">
              <div className="register-example-top">
                <label htmlFor={id}>If more seats were filled</label>
                {example && (
                  <button type="button" className="link" onClick={() => setCount(seated)}>
                    Back to today
                  </button>
                )}
              </div>
              <input
                id={id}
                type="range"
                min={first}
                max={cap}
                value={Math.max(count, first)}
                onChange={(e) => setCount(Number(e.target.value))}
                aria-valuetext={`${count} seated, ${votes} ${votes === 1 ? "vote" : "votes"} needed`}
              />
            </div>
          )}
          <p className="text-muted">
            Changes to the network and new members need two-thirds of seated members,
            rounded up. Absent members still count.
          </p>
        </div>
      </div>
      {children}
    </div>
  );
}
