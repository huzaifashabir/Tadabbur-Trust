import { useState } from "react";

// Shows /public/quran-cover.jpg. If that file is missing (it is not in the ZIP),
// a drawn cover is shown instead, so the page never looks broken.
export default function BookCover({ className = "" }) {
  const [failed, setFailed] = useState(false);

  if (!failed) {
    return (
      <img
        src="/quran-cover.jpg"
        alt="Bayan-ul-Quran, Urdu translation by Dr. Israr Ahmed"
        className={`book-photo ${className}`}
        onError={() => setFailed(true)} // image missing? switch to the drawn cover
      />
    );
  }

  return (
    <div
      className={`book-drawn ${className}`}
      role="img"
      aria-label="Bayan-ul-Quran by Dr. Israr Ahmed"
    >
      <div className="book-drawn-inner">
        <span className="book-drawn-title">Bayan-ul-Quran</span>
        <span className="book-drawn-line" />
        <span className="book-drawn-sub">Urdu Translation</span>
        <span className="book-drawn-author">Dr. Israr Ahmed</span>
      </div>
    </div>
  );
}
