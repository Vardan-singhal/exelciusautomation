"use client";

import { useState } from "react";

export default function CareerApplicationForm() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  return <form className="enquiry-form" onSubmit={async event => {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setMessage("");
    const body = new FormData(form);
    body.set("kind", "career");
    try {
      const response = await fetch("/api/submissions", { method: "POST", body });
      const result = await response.json();
      setError(!response.ok);
      setMessage(response.ok ? "Your application was submitted." : result.error || "Your application could not be submitted.");
      if (response.ok) form.reset();
    } catch {
      setError(true);
      setMessage("Your application could not be submitted. You can still send it by email.");
    } finally {
      setPending(false);
    }
  }}>
    <div className="form-grid">
      <label>Full name<input name="name" autoComplete="name" maxLength={100} required /></label>
      <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
      <label>Phone<input name="phone" type="tel" autoComplete="tel" maxLength={25} required /></label>
      <label>Position<input name="position" maxLength={150} required /></label>
      <label className="full">Résumé (PDF, DOC or DOCX, under 4 MB)<input name="resume" type="file" accept=".pdf,.doc,.docx" required /></label>
      <label className="full">Message<textarea name="message" rows={4} maxLength={5000} /></label>
    </div>
    <button type="submit" className="button" disabled={pending}>{pending ? "Submitting…" : "Submit Application"}</button>
    {message && <p role={error ? "alert" : "status"}>{message}</p>}
  </form>;
}
