import { SITE } from "../config.js";
import usePageTitle from "../lib/usePageTitle.js";

export default function Privacy() {
  usePageTitle("Privacy Policy | Tadabbur Trust");

  return (
    <section className="page-section">
      <div className="container narrow prose">
        <h1>Privacy Policy</h1>
        <p className="lead">
          Aapki di hui tamam maloomat mehfooz rakhi jati hain aur sirf aapki
          Quran request aur delivery ke silsilay mein istemal ki jati hain.
        </p>

        <h2>Hum kya maloomat lete hain</h2>
        <p>
          Hum sirf wohi maloomat lete hain jo aap ki Quran request poori karne
          ke liye zaroori hain: aap ka naam, phone number, mukammal address,
          Quran ki tadaad, aur agar aap likhna chahein to koi mazeed tafseel.
        </p>

        <h2>Maloomat ka istemal</h2>
        <p>
          Aap ka naam, phone number aur address sirf request sambhalne aur
          delivery ka intezam karne ke liye istemal hote hain. Hum inhein kisi
          aur maqsad ke liye istemal nahi karte.
        </p>

        <h2>Maloomat ki hifazat</h2>
        <p>
          Aap ki maloomat mehfooz rakhi jati hain, website par kisi ko dikhai
          nahi jati, aur kisi ghair mutalliq maqsad ke liye istemal nahi hoti.
        </p>

        {/* IMPROVEMENT (optional): where the data is kept */}
        <h2>Maloomat kahan rakhi jati hain</h2>
        <p>
          Aap ki request aik online database service par mehfooz hoti hai. Is
          tak sirf Tadabbur Trust chalane wale ki raseei hai.
        </p>
        <p>
          Spam rokne ke liye aap ke internet address ka aik chhupa hua code sirf
          aik ghante ke liye rakha jata hai. Aap ka asal address save nahi hota.
        </p>

        <h2>WhatsApp</h2>
        <p>
          Request save hone ke baad WhatsApp mein aap ki details ke saath aik
          message tayyar hota hai. Yeh message aap khud send karte hain. Hum aap
          ki taraf se koi message khud nahi bhejte.
        </p>

        {/* IMPROVEMENT (optional): how to ask for removal */}
        <h2>Maloomat hataane ke liye rabta</h2>
        <p>
          Agar aap chahte hain ke aap ki maloomat hata di jayein, to WhatsApp
          par rabta karein:{" "}
          <a
            href={`https://wa.me/${SITE.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {SITE.whatsappDisplay}
          </a>
          .
        </p>
      </div>
    </section>
  );
}
