const FAQS = [
  {
    q: "Kya Quran bilkul free hai?",
    a: "Ji haan, Quran bilkul muft hai aur iski delivery bhi free hai. Aapko kisi qisam ki payment nahi karni hogi.",
  },
  {
    q: "Kya har koi Quran hasil kar sakta hai?",
    a: "Ji haan, Pakistan mein koi bhi shakhs hamari website ke zariye Quran request kar sakta hai.",
  },
  {
    q: "Quran ki delivery bhi free hai?",
    a: "Ji haan, Quran aur delivery dono bilkul free hain.",
  },
  {
    q: "Kya aik se zyada Quran mangwa sakte hain?",
    a: "Ji haan, aap apni zaroorat ke mutabiq aik ya aik se zyada Qurans request kar sakte hain.",
  },
  {
    q: "Quran hasil karne ke liye kya karna hoga?",
    a: "Website par request form fill karein, apni details submit karein aur WhatsApp ke zariye hum se rabta karein.",
  },
];

// <details> and <summary> are built-in HTML: they open and close by themselves,
// and they already work with the keyboard and screen readers. No JavaScript needed.
export default function FAQ() {
  return (
    <div className="faq-list">
      {FAQS.map((item) => (
        <details key={item.q} className="faq-item">
          <summary>{item.q}</summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  );
}
