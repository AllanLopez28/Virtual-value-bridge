"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Check, Phone, ShieldCheck } from "lucide-react";
import { sendGTMEvent } from "@next/third-parties/google";

const questions = [
  { key: "model", title: "What kind of estimating help do you need?", options: ["A dedicated full-time estimator", "Project-based takeoffs", "Other"] },
  { key: "trade", title: "What type of contractor are you?", options: ["Roofing", "General contractor", "Remodeling", "Tile & flooring", "HVAC", "Plumbing", "Electrical", "Other"] },
];
const copy = ["Get matched in 48 hours","Name","Email","Phone","(optional)","Please add your name and a valid email.","Please enter a 10-digit U.S. phone number, or leave it blank.","Get matched with an estimator","Your information is secure and will not be shared. No spam.","Thanks, we’ve got it.","Our team will reply with estimator profiles that match your trade.","Prefer to talk now? +1 (718) 650-6786","We couldn’t send your request. Please try again or contact info@vvbridge.net."];
const compactCopy = ["Work email", "Support type", "Contractor trade", "Select support type", "Select trade", "Project scope", "Please select a support type and contractor trade."];
const attributionKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid"];
const takeoffCopy = {
  title: "Request a project-based takeoff quote",
  submit: "Request a takeoff quote",
  success: "Our team will review your project scope and timing, then contact you to confirm the plans, deliverables and quote.",
  scope: "What does your project need?",
  scopeHint: "For example: material quantities for a commercial roofing bid.",
  deadline: "Target bid deadline",
  error: "Please describe the project so we can scope your takeoff.",
};

export function formatPhone(value: string) {
  const digits = value.replace(/\D/g, "").replace(/^1/, "").slice(0, 10);
  if (digits.length < 4) return digits.length ? `(${digits}` : "";
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

export default function EstimatorForm({ initialModel = "", initialTrade = "" }: { initialModel?: string; initialTrade?: string }) {
  const [answers, setAnswers] = useState<string[]>([initialModel, initialTrade]);
  const [status, setStatus] = useState<"idle" | "sending" | "error" | "success">("idle");
  const [invalid, setInvalid] = useState(false);
  const [phoneInvalid, setPhoneInvalid] = useState(false);
  const [phone, setPhone] = useState("");
  const [scope, setScope] = useState("");
  const [deadline, setDeadline] = useState("");
  const [scopeInvalid, setScopeInvalid] = useState(false);
  const [selectionInvalid, setSelectionInvalid] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const success = useRef<HTMLDivElement>(null);
  const submitting = useRef(false);
  const isTakeoff = answers[0] === "Project-based takeoffs";
  function choose(index: number, value: string) {
    setAnswers(previous => { const next = [...previous]; next[index] = value; return next; });
    setSelectionInvalid(false);
    if (index === 0) setScopeInvalid(false);
  }

  useEffect(() => {
    const pick = (event: Event) => {
      const value = (event as CustomEvent<string>).detail;
      if (!questions[0].options.includes(value) || submitting.current || status === "success") return;
      setAnswers(previous => { const next = [...previous]; next[0] = value; return next; });
      setScopeInvalid(false);
    };
    window.addEventListener("estimator-model-pick", pick);
    return () => window.removeEventListener("estimator-model-pick", pick);
  }, [status]);

  useEffect(() => {
    if (status === "success") success.current?.focus({ preventScroll: true });
  }, [status]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || status === "success") return;
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") || "").trim();
    const email = String(fields.get("email") || "").trim();
    const digits = phone.replace(/\D/g, "");
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setInvalid(true);
      form.current?.querySelector<HTMLInputElement>(`input[name="${name ? "email" : "name"}"]`)?.focus();
      return;
    }
    setInvalid(false);
    if (digits.length && digits.length !== 10) { setPhoneInvalid(true); form.current?.querySelector<HTMLInputElement>('input[name="phone"]')?.focus(); return; }
    setPhoneInvalid(false);
    const missing = questions.findIndex((question, index) => !question.options.includes(answers[index]));
    if (missing !== -1) { setSelectionInvalid(true); form.current?.querySelector<HTMLSelectElement>(`select[name="${questions[missing].key}"]`)?.focus(); return; }
    setSelectionInvalid(false);
    if (isTakeoff && !scope.trim()) {
      setScopeInvalid(true);
      form.current?.querySelector<HTMLTextAreaElement>('textarea[name="projectScope"]')?.focus();
      return;
    }
    setScopeInvalid(false);
    const query = new URLSearchParams(window.location.search);
    const attribution = attributionKeys.map(key => query.get(key) ? `${key}: ${query.get(key)}` : "").filter(Boolean);
    const payload = {
      name,
      email,
      company: "",
      countryCode: digits ? "+1" : "",
      phone: digits,
      supportType: answers[0],
      processDetails: [
        `Estimating help: ${answers[0]}`,
        `Contractor type: ${answers[1]}`,
        ...(isTakeoff ? [`Project scope: ${scope.trim()}`, `Target bid deadline: ${deadline || "Not specified"}`] : []),
        ...attribution,
        `Landing page: ${window.location.href.split("#")[0]}`
      ].join("\n")
    };
    submitting.current = true;
    setStatus("sending");
    try {
      const response = await fetch("/api/intro-call", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      // Retain the existing redundant inbox delivery. Conversion still requires API success.
      const backup = new FormData();
      Object.entries(payload).forEach(([key, value]) => backup.append(key, value));
      void fetch(process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT || "https://formspree.io/f/mdaqdywp", { method: "POST", body: backup, headers: { Accept: "application/json" } }).catch(() => {});
      if (!response.ok) throw new Error("Lead submission failed");
      sendGTMEvent({ event: "generate_lead", lead_type: "estimating_support", lead_model: isTakeoff ? "project_takeoff" : answers[0] === questions[0].options[0] ? "dedicated_estimator" : "other" });
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#thank-you`);
      setStatus("success");
    } catch { setStatus("error"); } finally { submitting.current = false; }
  }

  return <form className="lead compact-lead" id="lead" ref={form} noValidate aria-labelledby="lead-title" onSubmit={submit} aria-busy={status === "sending"}>
    <p className="lead-title" id="lead-title">{isTakeoff ? takeoffCopy.title : copy[0]}</p>
    {status === "success" ? <div className="step done" ref={success} tabIndex={-1} role="status"><span className="done-ic"><Check /></span><h3>{copy[9]}</h3><p>{isTakeoff ? takeoffCopy.success : copy[10]}</p><a className="call-now" href="tel:+17186506786"><Phone />{copy[11]}</a></div> : <>
      <fieldset className="step fields compact-fields" tabIndex={-1} disabled={status === "sending"} aria-label="Your details and estimating needs">
        <div className="compact-pair contact-pair">
          <label><span>{copy[1]}</span><input name="name" autoComplete="name" required aria-invalid={invalid} aria-describedby={invalid ? "contact-err" : undefined} /></label>
          <label><span>{copy[3]} <em>{copy[4]}</em></span><input name="phone" type="tel" autoComplete="tel-national" inputMode="numeric" placeholder="(555) 555-5555" maxLength={14} aria-invalid={phoneInvalid} aria-describedby={phoneInvalid ? "phone-err" : undefined} value={phone} onChange={event => { setPhone(formatPhone(event.target.value)); setPhoneInvalid(false); }} /></label>
        </div>
        <label><span>{compactCopy[0]}</span><input name="email" type="email" autoComplete="email" required aria-invalid={invalid} aria-describedby={invalid ? "contact-err" : undefined} /></label>
        <label><span id="lead-model-label">{compactCopy[1]}</span><select aria-labelledby="lead-model-label" name="model" required value={answers[0] || ""} aria-invalid={selectionInvalid && !answers[0]} aria-describedby={selectionInvalid ? "selection-err" : undefined} onChange={event => choose(0, event.target.value)}><option value="" disabled>{compactCopy[3]}</option>{questions[0].options.map(option => <option key={option}>{option}</option>)}</select></label>
        <label><span id="lead-trade-label">{compactCopy[2]}</span><select aria-labelledby="lead-trade-label" name="trade" required value={answers[1] || ""} aria-invalid={selectionInvalid && !answers[1]} aria-describedby={selectionInvalid ? "selection-err" : undefined} onChange={event => choose(1, event.target.value)}><option value="" disabled>{compactCopy[4]}</option>{questions[1].options.map(option => <option key={option}>{option}</option>)}</select></label>
        {isTakeoff && <>
          <label><span>{compactCopy[5]}</span><textarea name="projectScope" rows={2} required maxLength={2000} placeholder={takeoffCopy.scopeHint} value={scope} aria-invalid={scopeInvalid} aria-describedby={scopeInvalid ? "scope-err" : undefined} onChange={event => { setScope(event.target.value); setScopeInvalid(false); }} /></label>
          <label><span>{takeoffCopy.deadline} <em>{copy[4]}</em></span><input name="projectDeadline" type="date" value={deadline} onChange={event => setDeadline(event.target.value)} /></label>
        </>}
      </fieldset>
      <p className="err" id="contact-err" role="alert" hidden={!invalid}>{copy[5]}</p>
      <p className="err" id="phone-err" role="alert" hidden={!phoneInvalid}>{copy[6]}</p>
      <p className="err" id="selection-err" role="alert" hidden={!selectionInvalid}>{compactCopy[6]}</p>
      <p className="err" id="scope-err" role="alert" hidden={!scopeInvalid}>{takeoffCopy.error}</p>
      {status === "error" && <p className="err" role="alert">{copy[12]}</p>}
      <button className="submit" type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : isTakeoff ? takeoffCopy.submit : copy[7]}<ArrowRight className="ar" /></button>
      <p className="priv"><ShieldCheck />{copy[8]}</p>
    </>}
  </form>;
}
