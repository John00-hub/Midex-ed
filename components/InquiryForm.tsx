"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { WHATSAPP_LINK } from "@/lib/contact";

type FormStatus = "idle" | "submitting" | "success" | "error";

type SubmissionResult = {
  ok?: boolean;
  message?: string;
};

export default function InquiryForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [message, setMessage] = useState("Share only the details needed to scope your website.");
  const [startedAt, setStartedAt] = useState(0);

  useEffect(() => {
    setStartedAt(Date.now());
  }, []);

  async function submitBrief(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const payload = {
      fullName: String(data.get("fullName") ?? "").trim(),
      business: String(data.get("business") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      website: String(data.get("website") ?? "").trim(),
      projectType: String(data.get("projectType") ?? ""),
      budget: String(data.get("budget") ?? "").trim(),
      projectDescription: String(data.get("projectDescription") ?? "").trim(),
      fax: String(data.get("fax") ?? "").trim(),
      startedAt,
    };

    setStatus("submitting");
    setMessage("Sending your enquiry…");

    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({})) as SubmissionResult;

      if (!response.ok || result.ok !== true) {
        setStatus("error");
        setMessage(result.message || "Nothing was sent. Please try again in a moment.");
        return;
      }

      setStatus("success");
      setMessage("Your enquiry was accepted for delivery to the studio. Thank you.");
      form.reset();
      setStartedAt(Date.now());
    } catch {
      setStatus("error");
      setMessage("We couldn’t reach the enquiry service. Nothing was sent; please try again later.");
    }
  }

  return (
    <form className="inquiry-form" onSubmit={submitBrief} aria-busy={status === "submitting"}>
      <div className="form-two-up">
        <label><span className="field-label">Full name <span className="required-mark" aria-hidden="true">*</span></span><input name="fullName" type="text" autoComplete="name" minLength={2} maxLength={120} placeholder="Your name" required /></label>
        <label><span className="field-label">Business or organisation <span className="required-mark" aria-hidden="true">*</span></span><input name="business" type="text" autoComplete="organization" minLength={2} maxLength={160} placeholder="Organisation name" required /></label>
      </div>
      <div className="form-two-up">
        <label><span className="field-label">Email address <span className="required-mark" aria-hidden="true">*</span></span><input name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" required /></label>
        <label><span className="field-label">Current website <span className="optional-label">Optional</span></span><input name="website" type="url" autoComplete="url" maxLength={2048} placeholder="https://example.com" /></label>
      </div>
      <div className="form-two-up">
        <label><span className="field-label">Project type <span className="required-mark" aria-hidden="true">*</span></span>
          <select name="projectType" defaultValue="" required>
            <option value="" disabled>Select a project type</option>
            <option>New custom website</option>
            <option>Corporate or business website</option>
            <option>Legal or professional-services website</option>
            <option>Website redesign or rebuild</option>
            <option>Responsive development or technical optimisation</option>
            <option>Another website project</option>
          </select>
        </label>
        <label><span className="field-label">Approximate budget <span className="optional-label">Optional</span></span><input name="budget" type="text" maxLength={100} placeholder="e.g. ₦1,500,000 or USD 2,000" /></label>
      </div>
      <label><span className="field-label">Project description <span className="required-mark" aria-hidden="true">*</span></span><textarea name="projectDescription" rows={5} minLength={20} maxLength={5000} aria-describedby="project-description-help" placeholder="What does the site need to do, who is it for and what would you like to change or build?" required /></label>
      <span className="form-help" id="project-description-help">A short outline of the audience, purpose and main requirements is enough to begin.</span>

      <div className="honeypot" aria-hidden="true">
        <label htmlFor="inquiry-fax">Leave this field empty<input id="inquiry-fax" name="fax" type="text" autoComplete="off" tabIndex={-1} /></label>
      </div>

      <input type="hidden" name="startedAt" value={startedAt} />
      <div className="form-submit-row">
        <button className="button button-dark" type="submit" disabled={status === "submitting"}>
          {status === "submitting" ? "Sending…" : "Request a quote"}
          {status !== "submitting" && <ArrowUpRight size={16} aria-hidden="true" />}
        </button>
        <p className={`form-note status-${status}`} role={status === "error" ? "alert" : "status"} aria-live={status === "error" ? "assertive" : "polite"} aria-atomic="true">
          {message}
          {status === "error" && <> <a className="form-whatsapp-fallback" href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">Chat with us on WhatsApp</a> and we&apos;ll help you from there.</>}
        </p>
      </div>
      <p className="form-fineprint"><ShieldCheck size={14} aria-hidden="true" /> Your details are used to review this website enquiry. Please do not include passwords, payment details or sensitive personal information.</p>
    </form>
  );
}
