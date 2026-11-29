import { useEffect, useState } from "react";
import useGoToRequest from "../lib/useGoToRequest.js";

// A button fixed to the bottom of PHONE screens (CSS hides it on big screens).
// It hides itself while the hero or the request form is on screen,
// because those already have the button.
export default function StickyCta() {
  const goToRequest = useGoToRequest();
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const elements = ["hero", "request"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    // Very old browser? Just always show the button.
    if (elements.length === 0 || !("IntersectionObserver" in window)) {
      setHidden(false);
      return;
    }
    const visible = new Set(); // which of the two sections are on screen now
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        });
        setHidden(visible.size > 0);
      },
      { threshold: 0.15 }, // "visible" = at least 15% is on screen
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect(); // clean up when the page changes
  }, []);

  return (
    <div
      className={`sticky-cta ${hidden ? "is-hidden" : ""}`}
      aria-hidden={hidden}
    >
      {/* tabIndex -1 = the Tab key skips this button while it is hidden */}
      <button
        type="button"
        className="btn btn-gold btn-block"
        onClick={goToRequest}
        tabIndex={hidden ? -1 : 0}
      >
        Request Your Free Quran
      </button>
    </div>
  );
}
