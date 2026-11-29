import { DONATED_COUNT } from "../config.js";

export default function Counter() {
  const first = DONATED_COUNT === 1; // singular or plural words
  return (
    <div className="counter-card">
      {/* IMPROVEMENT: the original had aria-label on this <p>. Screen readers
          usually ignore aria-label on plain text, and the title below already
          explains the number. So it is removed. */}
      <p className="counter-number">{DONATED_COUNT.toLocaleString("en-US")}</p>
      <div>
        <p className="counter-title">
          {first ? "Quran Donated" : "Qurans Donated"}
        </p>
        <p className="counter-note">
          {first
            ? "Pehla Quran pohnch chuka hai. Yeh sirf shuruaat hai, insha-Allah yeh ginti barhegi."
            : "Yeh ginti un Qurans ki hai jo waqai pohnchaye ja chuke hain."}
        </p>
      </div>
    </div>
  );
}
