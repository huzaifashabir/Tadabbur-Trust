import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import useGoToRequest from "../lib/useGoToRequest.js";

export default function Header() {
  const [open, setOpen] = useState(false); // is the phone menu open?
  const { pathname } = useLocation();
  const goToRequest = useGoToRequest();

  // Close the menu whenever the page changes
  useEffect(() => setOpen(false), [pathname]);

  // IMPROVEMENT (keyboard users): the Escape key closes the open menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="site-header">
      <div className="container header-row">
        <Link to="/" className="brand">
          Tadabbur Trust
        </Link>

        {/* aria-expanded tells screen readers if the menu is open */}
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>

        <nav
          id="main-nav"
          className={`main-nav ${open ? "is-open" : ""}`}
          aria-label="Main"
        >
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/about">About Us</NavLink>
          <NavLink to="/privacy">Privacy Policy</NavLink>
          <button
            type="button"
            className="btn btn-gold btn-small"
            onClick={() => {
              setOpen(false);
              goToRequest();
            }}
          >
            Request Quran
          </button>
        </nav>
      </div>
    </header>
  );
}
