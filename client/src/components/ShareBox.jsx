import { useState } from "react";

// Lets visitors pass the website on. This is how the Quran reaches more homes.
export default function ShareBox() {
  const [copied, setCopied] = useState(false);
  const url = window.location.origin; // the website's own address
  const text = `Tadabbur Trust Pakistan bhar mein Bayan-ul-Quran bilkul muft bhej raha hai. Aap bhi apna Quran mangwayein: ${url}`;
  // encodeURIComponent makes spaces and symbols safe inside a link
  const whatsappShare = `https://wa.me/?text=${encodeURIComponent(text)}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Some browsers block copying. Then we show the link to copy by hand.
      window.prompt("Is link ko copy karein:", url);
    }
  }

  return (
    <div className="share-box">
      <div>
        <h2>Is neki ko aage barhayein</h2>
        <p>
          Jis ko dekhne ke baad kisi ko Quran mil jaye, us ka ajar aap ko bhi
          milne ki umeed hai. Apne ghar walon, dostoon aur group mein yeh link
          bhejein.
        </p>
      </div>
      <div className="share-actions">
        <a
          className="btn btn-gold"
          href={whatsappShare}
          target="_blank"
          rel="noopener noreferrer"
        >
          Share on WhatsApp
        </a>
        {/* aria-live: a screen reader announces the "copied" message */}
        <button
          type="button"
          className="btn btn-outline-light"
          onClick={copyLink}
          aria-live="polite"
        >
          {copied ? "Link copy ho gaya" : "Copy link"}
        </button>
      </div>
    </div>
  );
}
