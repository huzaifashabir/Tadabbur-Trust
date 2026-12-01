import BookCover from "../components/BookCover.jsx";
import Counter from "../components/Counter.jsx";
import FAQ from "../components/FAQ.jsx";
import RequestForm from "../components/RequestForm.jsx";
import ShareBox from "../components/ShareBox.jsx";
import StickyCta from "../components/StickyCta.jsx";
import useGoToRequest from "../lib/useGoToRequest.js";
import { ORGANIZER_NAME, SITE } from "../config.js";
import usePageTitle from "../lib/usePageTitle.js";
import DonateSection from "../components/DonateSection.jsx";
// The texts live in lists at the top, so the page code below stays short.
const TRUST = [
  "Quran muft",
  "Delivery muft",
  "Poore Pakistan mein",
  "Koi account nahi",
];

const STEPS = [
  [
    "Form bharein",
    "Apna naam, phone number, address aur Quran ki tadaad likhein.",
  ],
  ["Request save hogi", "Aap ki request hamare paas mehfooz ho jati hai."],
  [
    "WhatsApp message send karein",
    "WhatsApp khulega. Tayyar message send karein, phir hum delivery ke liye rabta karenge.",
  ],
];

const BOOK_DETAILS = [
  ["Book Name", "Bayan-ul-Quran"],
  ["Translation", "Urdu"],
  ["Author", "Dr. Israr Ahmed"],
  ["Quantity", "Single physical book"],
  ["Price", "Free"],
  ["Delivery", "Free across Pakistan"],
];

const ADAB = [
  [
    "Baa-wuzu ho kar chhuyein",
    "Quran ko saaf haathon aur wuzu ki halat mein pakarna adab hai.",
  ],
  [
    "Uncha aur saaf jagah rakhein",
    "Isay zameen par ya bay-izzati wali jagah par na rakhein, aur is ke upar koi cheez na rakhein.",
  ],
  [
    "Bismillah se shuru karein",
    "Izzat ke saath kholein aur parhne se pehle Bismillah parhein.",
  ],
  [
    "Roz thora thora parhein",
    "Chahe aik safha ho, lekin rozana. Saath tarjuma parh kar mafhoom samajhne ki koshish karein.",
  ],
  [
    "Doosron ko sikhayein",
    "Ghar ke bachon aur buzurgon ko saath bitha kar parhein, taa-ke sab ko faida ho.",
  ],
];

export default function Home() {
  usePageTitle("Tadabbur Trust | Free Quran Pakistan");
  const goToRequest = useGoToRequest();

  return (
    <>
      {/* Hero */}
      <section className="hero" id="hero">
        <div className="container hero-grid">
          <div className="hero-text">
            <h1>Apna Quran muft mangwayein.</h1>
            <p className="hero-lead">
              Tadabbur Trust Pakistan bhar mein Bayan-ul-Quran (Urdu tarjuma,
              Dr. Israr Ahmed) bilkul muft pohncha raha hai. Na Quran ki qeemat,
              na delivery ka kharcha.
            </p>
            <button
              type="button"
              className="btn btn-gold btn-large"
              onClick={goToRequest}
            >
              Request Your Free Quran
            </button>
          </div>
          <div className="hero-book">
            <BookCover />
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="trust-strip" aria-label="Highlights">
        <ul className="container trust-list">
          {TRUST.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      {/* How it works: a real order, so numbers are used */}
      <section className="page-section" aria-labelledby="steps-title">
        <div className="container">
          <h2 id="steps-title">Kaise kaam karta hai</h2>
          <ol className="steps">
            {STEPS.map(([title, text]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* What "Tadabbur" means */}
      <section className="why-section">
        <div className="container why-grid">
          <div>
            <h2>Tadabbur ka matlab: ghaur karna</h2>
            <p>
              Quran sirf tilawat ke liye nahi, samajhne aur us par amal karne ke
              liye utara gaya. Is naam ke saath hamari koshish yehi hai ke log
              Quran ko apni zubaan mein parhein, us par ghaur karein aur apni
              zindagi mein laayein. Isi liye hum Urdu tarjume wala Quran pohncha
              rahe hain.
            </p>
          </div>
          <blockquote className="verse">
            {/* lang="ar" and dir="rtl": Arabic is read right to left */}
            <p className="arabic" lang="ar" dir="rtl">
              أَفَلَا يَتَدَبَّرُونَ الْقُرْآنَ
            </p>
            <p className="verse-text">
              Kya yeh log Quran par ghaur nahi karte?
            </p>
            <footer>Surah An-Nisa 4:82, Surah Muhammad 47:24</footer>
          </blockquote>
        </div>
      </section>

      {/* Quran information */}
      <section className="page-section" id="quran">
        <div className="container info-grid">
          <div>
            <h2>Hum kaunsa Quran de rahe hain</h2>
            <p className="lead">
              Bayan-ul-Quran Dr. Israr Ahmed ka Urdu tarjuma hai, jo Quran ko
              seedhe aur saaf alfaaz mein samajhne mein madad deta hai. Yeh book
              aap ko bilkul muft di jati hai.
            </p>
            <button
              type="button"
              className="btn btn-green"
              onClick={goToRequest}
            >
              Request Your Free Quran
            </button>
          </div>
          {/* dl = list of "label: value" pairs */}
          <dl className="book-details">
            {BOOK_DETAILS.map(([label, value]) => (
              <div key={label} className="book-row">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Purpose + counter */}
      <section className="page-section tint">
        <div className="container purpose-grid">
          <div>
            <h2>Sadqa-e-Jariya ki niyyat</h2>
            <p>
              Jab aap Quran parhte hain, samajhte hain aur doosron tak pohnchate
              hain, to is ka ajar chalta rehta hai. Hum chahte hain ke Quran
              sirf ghar ki almari mein na rahe, balkay parha jaye, samjha jaye
              aur us par amal ho.
            </p>
            <p>
              Har Quran jo kisi ke ghar pohnchta hai, hamare liye Sadqa-e-Jariya
              ki umeed hai. Aap bhi apne ghar walon aur jaan pehchan walon ke
              liye Quran mangwa kar is neki mein hissa le sakte hain.
            </p>
          </div>
          <Counter />
        </div>
      </section>
      {/* Support our work: donate Quran */}
      <DonateSection />

      {/* Care of the Quran */}
      <section className="page-section" aria-labelledby="adab-title">
        <div className="container adab-grid">
          <div>
            <h2 id="adab-title">Quran ke adab</h2>
            <p className="lead">
              Quran milne ke baad aap ne iski hifazat ka wada kiya hai. Yeh
              chand aasan baatein is mein madad karengi.
            </p>
          </div>
          <ul className="adab-list">
            {ADAB.map(([title, text]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Mission and vision */}
      <section className="mv-section">
        <div className="container mv-grid">
          <div className="mv-block">
            <h2>Hamara maqsad</h2>
            <p>
              Har us shakhs tak Quran pohnchana jo ise parhna aur samajhna
              chahta hai, chahe woh Pakistan ke kisi bhi shehar ya gaon mein ho.
            </p>
          </div>
          <div className="mv-block">
            <h2>Hamara khwab</h2>
            <p>
              Aisa Pakistan jahan har ghar mein Quran sirf rakha na jaye, balkay
              samjha aur apnaya jaye.
            </p>
          </div>
        </div>
      </section>

      {/* Shown only if ORGANIZER_NAME in config.js is not empty */}
      {ORGANIZER_NAME && (
        <section className="organizer">
          <div className="container narrow">
            <p>
              Tadabbur Trust ko <strong>{ORGANIZER_NAME}</strong> chala rahe
              hain. Koi bhi sawal ho to seedha{" "}
              <a
                href={`https://wa.me/${SITE.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp par rabta karein
              </a>
              .
            </p>
          </div>
        </section>
      )}

      {/* Hadith */}
      <section className="quote-section">
        <div className="container narrow">
          <blockquote>
            <p className="arabic" lang="ar" dir="rtl">
              خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ
            </p>
            <p className="quote-text">
              Tum mein sab se behtar woh hai jo Quran seekhe aur doosron ko
              sikhaye.
            </p>
            <footer>Sahih Bukhari</footer>
          </blockquote>
        </div>
      </section>

      {/* Request form: the form itself comes in the next step */}
      <section className="page-section" id="request">
        <div className="container form-wrap">
          <div className="form-intro">
            <h2>Request Your Free Quran</h2>
            <p className="lead">
              Neeche form bharein. Aap se koi paisa nahi liya jayega. Request
              save hone ke baad WhatsApp khulega aur aap ko tayyar message khud
              send karna hoga.
            </p>
          </div>
          <div className="form-card">
            <RequestForm />
          </div>
        </div>
      </section>

      {/* Share */}
      <section className="share-section">
        <div className="container">
          <ShareBox />
        </div>
      </section>

      {/* FAQ */}
      <section className="page-section tint">
        <div className="container narrow">
          <h2>Aksar pooche jane wale sawalat</h2>
          <FAQ />
        </div>
      </section>

      <StickyCta />
    </>
  );
}
