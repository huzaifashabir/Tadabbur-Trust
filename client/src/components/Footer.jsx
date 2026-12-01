import { Link } from "react-router-dom";
import { SITE } from "../config.js";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <p className="footer-brand">{SITE.name}</p>
          <p className="footer-text">
            Aik azaad (independent) koshish jo Pakistan bhar mein Bayan-ul-Quran
            muft pohnchati hai, taa-ke Quran parhna aur samajhna har kisi ke
            liye aasan ho.
          </p>
        </div>

        <div>
          <p className="footer-title">Pages</p>
          <ul className="footer-list">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/about">About Us</Link>
            </li>
            <li>
              <Link to="/privacy">Privacy Policy</Link>
            </li>
            <li>
              <Link to={{ pathname: "/", hash: "#donate" }}>Donate</Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="footer-title">Contact</p>
          <ul className="footer-list">
            <li>
              {/* rel="noopener noreferrer" keeps the new tab from controlling our page */}
              <a
                href={`https://wa.me/${SITE.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp: {SITE.whatsappDisplay}
              </a>
            </li>
            <li>
              <a
                href={SITE.instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>
            </li>
            <li>
              <a href={SITE.facebook} target="_blank" rel="noopener noreferrer">
                Facebook
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>
          © {new Date().getFullYear()} {SITE.name}. Sadqa-e-Jariya ki niyyat se.
        </p>
      </div>
    </footer>
  );
}
