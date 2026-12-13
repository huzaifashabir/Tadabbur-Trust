import { useRef, useState } from "react";
import { API_URL } from "../config.js";
import { buildWhatsAppUrl } from "../lib/whatsapp.js";
import { loadDetails, saveDetails, clearDetails } from "../lib/savedDetails.js";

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
  if (code === "+92" && digits.length === 12 && digits.startsWith("92")) {
    digits = digits.slice(2);
  }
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
  const formRef = useRef(null);
  const submittingRef = useRef(false); // stops a double click at once

  // If details were saved before, the form starts with them already filled in
  const [values, setValues] = useState(() => ({ ...START, ...loadDetails() }));
  const [remember, setRemember] = useState(() => loadDetails() !== null); // is the "remember" box ticked?
  const [hasSaved, setHasSaved] = useState(() => loadDetails() !== null); // is something saved on this device?
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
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

  // "Saved details hata dein": delete what we remembered and empty the form
  function forget() {
    clearDetails();
    setHasSaved(false);
    setRemember(false);
    setValues(START);
    setErrors({});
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

    // After 60 seconds we stop waiting. Retrying is safe: the server ignores duplicates.
    let saved = false; // becomes true only when the server saved the request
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

      // SAVED. Only now do we open WhatsApp.
      const url = buildWhatsAppUrl(payload);

      // Remember (or forget) the details on this device, as the visitor chose
      if (remember) {
        saveDetails({
          name: payload.name,
          countryCode: code,
          phoneNumber: digits, // the cleaned number, without the leading 0
          address: payload.address,
        });
        setHasSaved(true);
      } else {
        clearDetails();
        setHasSaved(false);
      }

      // Clear the form, so nobody sends the same request twice by mistake.
      // (If the visitor chose "remember", their name, phone and address come back.)
      setValues({ ...START, ...loadDetails() });
      setErrors({});

      saved = true;
      window.location.href = url; // go straight to WhatsApp: nothing else is shown
    } catch (err) {
      setServerError(
        err.name === "AbortError"
          ? "Server ne bohat der se jawab diya. Barah-e-meherbani dobara koshish karein."
          : "Server se rabta nahi ho saka. Apna internet check karein aur dobara koshish karein.",
      );
    } finally {
      clearTimeout(abortTimer);
      const release = () => {
        submittingRef.current = false;
        setSubmitting(false);
      };
      // After a save we keep showing "loading" while the phone switches to WhatsApp.
      // If WhatsApp did not open, the button is freed again after 4 seconds.
      if (saved) setTimeout(release, 4000);
      else release();
    }
  }

  // Links an input to its error message for screen readers
  const describe = (id) => (errors[id] ? `${id}-error` : undefined);
  const qtyNumber = parseInt(values.quantity, 10) || 1;

  return (
    // noValidate: we show our own messages, not the browser's popups
    <form
      className="request-form"
      onSubmit={handleSubmit}
      noValidate
      ref={formRef}
      aria-busy={submitting}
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
              if (!values.quantity || Number(values.quantity) < 1) {
                setField("quantity", "1");
              }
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

      {/* Remember my details on this device (the visitor chooses) */}
      <div className="field remember-row">
        <label className="agree">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          <span>
            Agli baar ke liye mera naam, phone aur address is device par yaad
            rakhein.
          </span>
        </label>
        <p className="remember-note">
          Yaad rakhne wali copy sirf aap ke browser mein hoti hai. Yeh option
          sirf apni personal device par chunein.
        </p>
        {/* shown only when something is saved on this device */}
        {hasSaved && (
          <button type="button" className="link-btn" onClick={forget}>
            Saved details hata dein
          </button>
        )}
      </div>

      <button
        type="submit"
        className="btn btn-green btn-block"
        disabled={submitting}
      >
        {submitting ? (
          <>
            <span className="spinner" aria-hidden="true" />
            Loading and opening WhatsApp...
          </>
        ) : (
          "Submit Request"
        )}
      </button>
      <p className="form-note">
        Request save hone ke baad WhatsApp khulega. Message aap ko khud send
        karna hoga.
      </p>
    </form>
  );
}
