"use client";
import { useRef, useState } from "react";
import { whatsapp } from "@/data/site";
import { categories } from "@/data/category-navigation.json";
import { enquiryEmail } from "@/lib/enquiry";

export default function EnquiryForm({ id = "enquiry", compact = false, settings }: { id?: string; compact?: boolean; settings?: { email: string; whatsapp: string; online: boolean } }) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const requestId = useRef("");
  const messageField = <label className="full">
    Message <span>*</span>
    <textarea name="message" rows={compact ? 3 : 4} required maxLength={5000} placeholder="Tell us about your requirements" />
  </label>;
  const additionalFields = <>
    <label>
      Phone Number <span hidden={compact}>*</span>
      <input type="tel" name="phone" autoComplete="tel" required={!compact} maxLength={25}
        pattern={"(?=(?:[^0-9]*[0-9]){7,15}[^0-9]*$)[+0-9\\s\\(\\)\\-]+"}
        title="Enter a phone number with 7–15 digits. Spaces, +, hyphens and parentheses are allowed." />
    </label>
    <label>
      Product Name <span hidden={compact}>*</span>
      <input name="product" required={!compact} maxLength={150} placeholder="Enter the product you need" />
    </label>
    <label>
      Category Name <span hidden={compact}>*</span>
      <select name="category" required={!compact} defaultValue="">
        <option value="" disabled>Select a category</option>
        {categories.map(category => <option key={category.id} value={category.title}>{category.title}</option>)}
        <option value="Other / Need guidance">Other / Need guidance</option>
      </select>
    </label>
    <label>
      Address
      <input name="address" autoComplete="street-address" maxLength={500} />
    </label>
  </>;
  return (
    <form
      id={id}
      className={`enquiry-form${compact ? " is-compact" : ""}`}
      aria-labelledby={`${id}-heading`}
      onChange={() => { setDraft(""); setError(""); setSaved(false); requestId.current = ""; }}
      onInvalidCapture={event => {
        const disclosure = (event.target as HTMLElement).closest('details');
        if (disclosure) disclosure.open = true;
      }}
      onSubmit={async (event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        try {
          setDraft(enquiryEmail(data, window.location.href, settings?.email));
          setError("");
        } catch {
          setDraft("");
          setError("We couldn't prepare the email draft. Please try again or contact us on WhatsApp.");
          return;
        }
        if (settings?.online) {
          requestId.current ||= crypto.randomUUID();
          data.set("kind", "inquiry");
          data.set("source", window.location.pathname);
          data.set("requestId", requestId.current);
          setPending(true);
          try {
            const result = await fetch("/api/submissions", { method: "POST", body: data });
            if (!result.ok) throw new Error();
            setSaved(true);
          } catch {
            setError("The online enquiry could not be saved. You can still send the email draft.");
          } finally {
            setPending(false);
          }
        }
      }}
    >
      <span className="eyebrow">LET’S START A CONVERSATION</span>
      <p className="display-h2" id={`${id}-heading`}>Enquiry Form</p>
      <p>Share your requirements with our engineering team. Fields marked * are required.</p>
      <div className="form-grid">
        <label>
          Full Name <span>*</span>
          <input name="name" autoComplete="name" required maxLength={100} />
        </label>
        {compact && <label>Company name<input name="company" autoComplete="organization" maxLength={150} /></label>}
        <label>
          Email <span>*</span>
          <input type="email" name="email" autoComplete="email" required maxLength={254} />
        </label>
        {compact ? <>{messageField}<details className="additional-enquiry-fields full"><summary>Additional project details (optional)</summary><div className="form-grid">{additionalFields}</div></details></> : <>{additionalFields}{messageField}</>}
      </div>
      <p className="form-note">
        {settings?.online ? "Submit your enquiry online or use the email draft if online submission is unavailable. " : "Prepare your enquiry, then open the email draft to review and send. "}
        You can also <a href={settings?.whatsapp || whatsapp}>enquire on WhatsApp</a>.
      </p>
      <button className="button" type="submit" disabled={pending}>{pending ? "Saving enquiry…" : settings?.online ? "Submit Enquiry" : "Prepare Enquiry Email"}</button>
      {error && <p role="alert">{error}</p>}
      {saved && <p role="status">Your enquiry was submitted.</p>}
      {draft && !saved && (
        <div className="draft-ready" role="status">
          <strong>Your email draft is ready.</strong>
          <p>Open it in your email app, review your details and send it to our team.</p>
          <a className="button" href={draft}>Open Email Draft</a>
        </div>
      )}
    </form>
  );
}
