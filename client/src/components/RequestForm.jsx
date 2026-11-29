import { useEffect, useRef, useState } from "react";
import { API_URL } from "../config.js";
import { buildWhatsAppUrl } from "../lib/whatsapp.js";
// What the form holds when it first opens
const START = {
  name: "",
  countryCode: "+92",
  phoneNumber: "",
  address: "",
  additionalDetails: "",
  quantity: "1",
  agree: false,
};

const MAX_QUANTITY = 100000;

// Turns what the person typed into a clean country code and digits.
function readPhone(values) {
  let code = values.countryCode.trim();
  if (code && !code.startsWith("+")) code = "+" + code;
  // keep only digits, and remove zeros at the start (0340... becomes 340...)
  let digits = values.phoneNumber.replace(/\D/g, "").replace(/^0+/, "");
  // IMPROVEMENT: many people type 923400407708 even though +92 is already there.
  // We remove the extra 92 for them instead of showing an error.
  if (code === "+92" && digits.length === 12 && digits.startsWith("92"))
    digits = digits.slice(2);
  return { code, digits };
}

// The checks. The SERVER repeats them (never trust the browser alone),
// but the browser checks first so people get quick help.
function validate(values) {
  const errors = {};

  // IMPROVEMENT: same letters-only rule as the server. Before, "Ali123" passed
  // here but the server rejected it, which was confusing.
  const name = values.name.trim();
  if (
    name.length < 2 ||
    name.length > 100 ||
    !/^[\p{L}\p{M}\s.'-]+$/u.test(name)
  ) {
    errors.name = "Barah-e-meherbani apna poora naam likhein.";
  }

  const { code, digits } = readPhone(values);
  if (!/^\+\d{1,4}$/.test(code)) {
    errors.phoneNumber = "Country code sahi likhein, jaise +92.";
  } else if (code === "+92" && digits.length !== 10) {
    errors.phoneNumber =
      "Number 0 ke baghair likhein, jaise 3400407708 (10 hindsay).";
  } else if (!/^\+\d{8,15}$/.test(code + digits)) {
    // IMPROVEMENT: the same rule as the server (8 to 15 digits in total).
    // The old rule let short numbers pass here and fail on the server.
    errors.phoneNumber = "Barah-e-meherbani sahi phone number likhein.";
  }

  const address = values.address.trim();
  if (address.length < 10 || address.length > 500) {
    errors.address =
      "Barah-e-meherbani mukammal address likhein (ghar, gali, shehar).";
  }

  if (values.additionalDetails.trim().length > 500) {
    errors.additionalDetails =
      "Additional details 500 huroof se zyada nahi ho sakte.";
  }

  const qty = Number(values.quantity);
  if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QUANTITY) {
    errors.quantity = "Quran ki tadaad kam az kam 1 honi chahiye.";
  }

  if (!values.agree) {
    errors.agree = "Request bhejne ke liye yeh wada karna zaroori hai.";
  }

  return errors;
}

// A small helper component: label + the input + the error message
function Field({ id, label, optional, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {optional && <span className="optional"> (optional)</span>}
      </label>
      {children}
      {error && (
        <p className="field-error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function RequestForm() {
  const [sentUrl, setSentUrl] = useState(""); // filled ONLY after the server saved the request
  const sentRef = useRef(null);

  // When saved, move keyboard and screen-reader focus to the "saved" message
  useEffect(() => {
    if (sentUrl) sentRef.current?.focus();
  }, [sentUrl]);

  // "Make another request": clear everything and show the form again
  function startAnother() {
    setValues(START);
    setErrors({});
    setServerError("");
    setSentUrl("");
  }
  const formRef = useRef(null);
  const submittingRef = useRef(false); // stops a double click at once
  const [values, setValues] = useState(START);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [slow, setSlow] = useState(false); // true when the server is slow to answer
  const [editCode, setEditCode] = useState(false);

  // Change one field, and clear that field's error message
  function setField(name, value) {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  }

  function changeQuantity(step) {
    const current = parseInt(values.quantity, 10) || 1;
    const next = Math.min(MAX_QUANTITY, Math.max(1, current + step));
    setField("quantity", String(next));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submittingRef.current) return;

    setServerError("");
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      // Move the keyboard focus to the first wrong field (helps screen readers too)
      requestAnimationFrame(() => {
        formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
      });
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    const { code, digits } = readPhone(values);
    const payload = {
      name: values.name.trim(),
      phone: code + digits,
      address: values.address.trim(),
      additionalDetails: values.additionalDetails.trim(),
      quantity: Number(values.quantity),
      agreementAccepted: true,
    };

    // IMPROVEMENT: free servers (Render) fall asleep and need up to a minute to
    // wake up. After 6 seconds we tell the person to wait, and after 60 seconds
    // we stop waiting. Retrying is safe: the server ignores duplicates.
    const slowTimer = setTimeout(() => setSlow(true), 6000);
    const controller = new AbortController();
    const abortTimer = setTimeout(() => controller.abort(), 60000);

    try {
      const res = await fetch(`${API_URL}/api/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        // The server said no. Show its messages. WhatsApp is NOT opened.
        if (data.errors) {
          setErrors({
            name: data.errors.name,
            phoneNumber: data.errors.phone, // server says "phone", the form says "phoneNumber"
            address: data.errors.address,
            additionalDetails: data.errors.additionalDetails,
            quantity: data.errors.quantity,
            agree: data.errors.agreementAccepted,
          });
        }
        setServerError(
          data.message ||
            "Aap ki request save nahi ho saki. Barah-e-meherbani dobara koshish karein.",
        );
        return;
      }

      // SAVED. Only now do we prepare WhatsApp. The thank-you page opens it.
      // SAVED. Only now do we open WhatsApp.
      const url = buildWhatsAppUrl(payload);
      setSentUrl(url); // shows the "saved" message with a backup button
      window.location.href = url; // opens WhatsApp right away
    } catch (err) {
      setServerError(
        err.name === "AbortError"
          ? "Server ne bohat der se jawab diya. Barah-e-meherbani dobara koshish karein."
          : "Server se rabta nahi ho saka. Apna internet check karein aur dobara koshish karein.",
      );
    } finally {
      clearTimeout(slowTimer);
      clearTimeout(abortTimer);
      submittingRef.current = false;
      setSubmitting(false);
      setSlow(false);
    }
  }

  // Links an input to its error message for screen readers
  const describe = (id) => (errors[id] ? `${id}-error` : undefined);
  const qtyNumber = parseInt(values.quantity, 10) || 1;
  // After saving, this message replaces the form
  if (sentUrl) {
    return (
      <div className="sent-box" role="status" tabIndex={-1} ref={sentRef}>
        <h3>JazakAllah Khair! Aap ki request save ho gayi.</h3>
        <p>
          Aakhri qadam: WhatsApp mein tayyar message <strong>send</strong>{" "}
          karein. Delivery ki baat WhatsApp par hogi. Agar WhatsApp khud nahi
          khula to neeche button dabayein.
        </p>
        <a
          className="btn btn-gold btn-large btn-block"
          href={sentUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open WhatsApp
        </a>
        <button
          type="button"
          className="btn btn-outline btn-block"
          onClick={startAnother}
        >
          Dusri request bharein
        </button>
      </div>
    );
  }
  return (
    // noValidate: we show our own messages, not the browser's popups
    <form
      className="request-form"
      onSubmit={handleSubmit}
      noValidate
      ref={formRef}
    >
      {serverError && (
        <div className="form-alert" role="alert">
          {serverError}
        </div>
      )}

      <Field id="name" label="Full Name" error={errors.name}>
        <input
          id="name"
          type="text"
          autoComplete="name"
          maxLength={100}
          value={values.name}
          onChange={(e) => setField("name", e.target.value)}
          placeholder="e.g. Muhammad Ahmed"
          aria-required="true"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={describe("name")}
        />
      </Field>

      <Field id="phoneNumber" label="Phone Number" error={errors.phoneNumber}>
        <div className="phone-row">
          {editCode ? (
            <input
              type="text"
              inputMode="tel"
              className="phone-code"
              maxLength={5}
              value={values.countryCode}
              onChange={(e) => setField("countryCode", e.target.value)}
              aria-label="Country code"
              aria-invalid={Boolean(errors.phoneNumber)}
            />
          ) : (
            <div className="phone-code-static">
              <span>{values.countryCode}</span>
              <button
                type="button"
                className="link-btn"
                aria-label="Change country code"
                onClick={() => setEditCode(true)}
              >
                Change
              </button>
            </div>
          )}
          <input
            id="phoneNumber"
            type="tel"
            autoComplete="tel-national"
            inputMode="tel"
            maxLength={20}
            value={values.phoneNumber}
            onChange={(e) => setField("phoneNumber", e.target.value)}
            placeholder="3400407708"
            aria-required="true"
            aria-invalid={Boolean(errors.phoneNumber)}
            aria-describedby={describe("phoneNumber")}
          />
        </div>
      </Field>

      <Field id="address" label="Complete Address" error={errors.address}>
        <textarea
          id="address"
          rows={4}
          maxLength={500}
          autoComplete="street-address"
          value={values.address}
          onChange={(e) => setField("address", e.target.value)}
          placeholder="e.g. House 12, Street 4, Sector F-8, Islamabad"
          aria-required="true"
          aria-invalid={Boolean(errors.address)}
          aria-describedby={describe("address")}
        />
      </Field>

      <Field
        id="additionalDetails"
        label="Additional Details"
        optional
        error={errors.additionalDetails}
      >
        <textarea
          id="additionalDetails"
          rows={3}
          maxLength={500}
          value={values.additionalDetails}
          onChange={(e) => setField("additionalDetails", e.target.value)}
          placeholder="Delivery ke liye koi hidayat ya nishani (optional)"
          aria-invalid={Boolean(errors.additionalDetails)}
          aria-describedby={describe("additionalDetails")}
        />
      </Field>

      <Field id="quantity" label="Quran Quantity" error={errors.quantity}>
        <div className="stepper">
          <button
            type="button"
            onClick={() => changeQuantity(-1)}
            aria-label="Decrease quantity"
            disabled={qtyNumber <= 1}
          >
            −
          </button>
          <input
            id="quantity"
            type="text"
            inputMode="numeric"
            value={values.quantity}
            // keep only digits, at most 6 of them
            onChange={(e) =>
              setField(
                "quantity",
                e.target.value.replace(/\D/g, "").slice(0, 6),
              )
            }
            // empty or 0? put 1 back when the person leaves the box
            onBlur={() => {
              if (!values.quantity || Number(values.quantity) < 1)
                setField("quantity", "1");
            }}
            aria-invalid={Boolean(errors.quantity)}
            aria-describedby={describe("quantity")}
          />
          <button
            type="button"
            onClick={() => changeQuantity(1)}
            aria-label="Increase quantity"
            disabled={qtyNumber >= MAX_QUANTITY}
          >
            +
          </button>
        </div>
      </Field>

      <div className="field">
        <label className="agree">
          <input
            type="checkbox"
            checked={values.agree}
            onChange={(e) => setField("agree", e.target.checked)}
            aria-required="true"
            aria-invalid={Boolean(errors.agree)}
            aria-describedby={describe("agree")}
          />
          <span>
            Main wada karta/karti hoon ke Quran Pak milne ke baad main isay
            parhunga/parhungi aur iski hifazat karunga/karungi.
          </span>
        </label>
        {errors.agree && (
          <p className="field-error" id="agree-error" role="alert">
            {errors.agree}
          </p>
        )}
      </div>

      <button
        type="submit"
        className="btn btn-green btn-block"
        disabled={submitting}
      >
        {submitting
          ? slow
            ? "Server jaag raha hai, thora intezar karein..."
            : "Request save ho rahi hai..."
          : "Submit Request"}
      </button>
      <p className="form-note">
        Request save hone ke baad WhatsApp khulega. Message aap ko khud send
        karna hoga.
      </p>
    </form>
  );
}
