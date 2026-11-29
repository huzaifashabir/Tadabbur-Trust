import { Link } from "react-router-dom";
import { ORGANIZER_NAME } from "../config.js";
import usePageTitle from "../lib/usePageTitle.js";

export default function About() {
  usePageTitle("About Us | Tadabbur Trust");

  return (
    <section className="page-section">
      <div className="container narrow prose">
        <h1>About Tadabbur Trust</h1>
        <p className="lead">
          Tadabbur Trust aik azaad (independent) koshish hai, jis ka maqsad
          Quran Pak ko Pakistan ke har us shakhs tak pohnchana hai jo ise parhna
          aur samajhna chahta hai.
        </p>

        <h2>Yeh koshish kyun shuru hui</h2>
        <p>
          Bohat se log Quran parhna aur samajhna chahte hain, lekin kabhi
          qeemat, kabhi dastiyabi ki wajah se unke paas apna Quran nahi hota.
          Hum ne yeh koshish is liye shuru ki ke Quran tak pohnchna aasan ho
          jaye. Is website par aap Bayan-ul-Quran (Urdu tarjuma, Dr. Israr
          Ahmed) bilkul muft mangwa sakte hain, delivery samet.
        </p>

        <h2>Hamara maqsad</h2>
        <p>
          Har us shakhs tak Quran pohnchana jo ise parhna aur samajhna chahta
          hai, aur Quran ke paigham ko parhne, samajhne aur us par amal karne ki
          hosla afzai karna.
        </p>

        <h2>Hamara khwab</h2>
        <p>
          Aisa Pakistan jahan har ghar mein Quran sirf rakha na jaye, balkay
          samjha aur apnaya jaye.
        </p>

        <h2>Sadqa-e-Jariya</h2>
        <p>
          Sadqa-e-Jariya aisi neki hai jis ka ajar us waqt bhi milta rehta hai
          jab tak us se faida uthaya jata rahe. Nabi (ﷺ) ne farmaya ke insan ke
          marne par uske amal ka silsila ruk jata hai, siwaye teen cheezon ke:
          sadqa-e-jariya, aisa ilm jis se faida uthaya jaye, aur nek aulad jo
          uske liye dua kare (Sahih Muslim). Quran pohnchana isi silsile ki aik
          koshish hai.
        </p>

        <h2>Ek zaroori baat</h2>
        <p>
          Tadabbur Trust aik azaad koshish hai. Yeh koi bara idara ya registered
          organization hone ka dawa nahi karti.
          {/* shown only if ORGANIZER_NAME in config.js is not empty */}
          {ORGANIZER_NAME &&
            ` Is koshish ko ${ORGANIZER_NAME} chala rahe hain.`}
        </p>

        <p>
          {/* Goes to Home and scrolls to the form */}
          <Link
            className="btn btn-green"
            to={{ pathname: "/", hash: "#request" }}
          >
            Request Your Free Quran
          </Link>
        </p>
      </div>
    </section>
  );
}
