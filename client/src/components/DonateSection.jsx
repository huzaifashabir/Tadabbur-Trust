import { useState } from "react";
import { DONATION, SITE } from "../config.js";

const MAX_QTY = 1000; // most Qurans one donor can pick

// A small button that copies a number to the phone's clipboard.
function CopyButton({ value }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500); // back to "Copy" after 2.5 seconds
    } catch {
      // Some browsers block copying. Then we show the number to copy by hand.
      window.prompt("Is number ko copy karein:", value);
    }
  }

  return (
    // aria-live: a screen reader announces the "Copied" message
    <button
      type="button"
      className="btn btn-outline btn-small copy-btn"
      onClick={copy}
      aria-live="polite"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export default function DonateSection() {
  // We keep what the person TYPES as text, so they can clear the box and type a new number.
  const [qtyText, setQtyText] = useState("1");
  // The real quantity: a whole number from 1 to MAX_QTY (empty or 0 counts as 1)
  const qty = Math.min(MAX_QTY, Math.max(1, parseInt(qtyText, 10) || 1));
  const total = qty * DONATION.pricePerQuran;

  // 1000 -> "Rs. 1,000"
  const money = (n) => `${DONATION.currency} ${n.toLocaleString("en-US")}`;

  function change(step) {
    setQtyText(String(Math.min(MAX_QTY, Math.max(1, qty + step))));
  }

  // IMPROVEMENT: a ready WhatsApp message so the donor can send the payment
  // screenshot. This is how you will know which payment belongs to which donor.
  const message =
    `Assalam o Alaikum Tadabbur Trust,\n` +
    `Main ne ${qty} Quran ki donation (${money(total)}) bheji hai.\n` +
    `Payment ka screenshot saath bhej raha/rahi hoon.`;
  const whatsappUrl = `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;

  return (
    <section
      className="page-section donate-section"
      id="donate"
      aria-labelledby="donate-title"
    >
      <div className="container">
        <h2 id="donate-title">Support Our Work</h2>
        <p className="lead narrow-text">
          Aap ki madad se mazeed Qurans un gharon tak pohnch sakte hain jo
          inhein mangwa nahi sakte. Neeche chunein ke aap kitne Qurans donate
          karna chahte hain.
        </p>

        <div className="donate-grid">
          {/* Left: choose how many Qurans */}
          <div className="donate-card">
            <h3>Donate Quran</h3>
            <p className="donate-price">
              Aik Quran ka hadiya: {money(DONATION.pricePerQuran)}
            </p>

            <label className="donate-label" htmlFor="donate-qty">
              Kitne Qurans donate karna chahte hain?
            </label>
            <div className="stepper">
              <button
                type="button"
                onClick={() => change(-1)}
                aria-label="Decrease quantity"
                disabled={qty <= 1}
              >
                −
              </button>
              <input
                id="donate-qty"
                type="text"
                inputMode="numeric"
                value={qtyText}
                // keep only digits, at most 4 of them
                onChange={(e) =>
                  setQtyText(e.target.value.replace(/\D/g, "").slice(0, 4))
                }
                // when the person leaves the box, show the clean number
                onBlur={() => setQtyText(String(qty))}
              />
              <button
                type="button"
                onClick={() => change(1)}
                aria-label="Increase quantity"
                disabled={qty >= MAX_QTY}
              >
                +
              </button>
            </div>

            {/* aria-live: the new total is announced when the quantity changes */}
            <p className="donate-total" aria-live="polite">
              <span>Aap ki donation</span>
              <strong>{money(total)}</strong>
            </p>
          </div>

          {/* Right: where to send the money */}
          <div>
            <ul className="account-list">
              {DONATION.accounts.map((acc) => (
                <li key={acc.method} className="account-card">
                  <p className="account-method">{acc.method}</p>

                  {/* The bank line shows only if a bank name is filled in config.js */}
                  {acc.bank && (
                    <div className="account-line">
                      <span>Bank</span>
                      <strong>{acc.bank}</strong>
                    </div>
                  )}

                  <div className="account-line">
                    <span>Account Title</span>
                    <strong>{acc.name}</strong>
                  </div>

                  <div className="account-line">
                    <span>{acc.numberLabel}</span>
                    <div className="account-value">
                      <strong className="account-number">{acc.number}</strong>
                      <CopyButton value={acc.number} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="donate-after">
              <p>
                <strong>Donation ke baad:</strong> payment ka screenshot
                WhatsApp par bhej dein, taa-ke hum aap ki donation ki tasdeeq
                kar saken.
              </p>
              <a
                className="btn btn-gold btn-block"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Send payment screenshot on WhatsApp
              </a>
            </div>

            <p className="donate-note">
              Sirf isi website par likhe gaye accounts mein donation bhejein.
              Hum aap se kabhi password, PIN ya code nahi mangte.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
