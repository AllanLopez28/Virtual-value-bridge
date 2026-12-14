"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Building2, CalendarDays, ChartNoAxesCombined, Check, CircleHelp, Clock, House, Megaphone, MessageSquare, Ruler, Search, ShoppingBag, UserRound, Users, X, Zap, BriefcaseBusiness, ReceiptText, type LucideIcon } from "lucide-react";
import { sendGTMEvent } from "@next/third-parties/google";
import { useCalendly } from "@/context/CalendlyContext";

export type FinderPreset = { need?: string; industry?: string };
const questions: { title: string; help: string; options: { label: string; icon: LucideIcon; filter?: string }[] }[] = [
  { title: "What do you need help with?", help: "Pick the one that matters most right now.", options: [
    { label: "Estimating & bids", icon: Ruler, filter: "construction" }, { label: "Customer support", icon: MessageSquare, filter: "cx" }, { label: "Admin & scheduling", icon: CalendarDays, filter: "operations" }, { label: "Bookkeeping & billing", icon: ReceiptText, filter: "finance" }, { label: "Property management", icon: House, filter: "property" }, { label: "Sales & marketing", icon: Megaphone, filter: "growth" }, { label: "Not sure yet", icon: CircleHelp, filter: "all" },
  ] },
  { title: "What industry are you in?", help: "We match you with someone who knows your field.", options: [
    { label: "Construction & trades", icon: House }, { label: "Property management", icon: Building2 }, { label: "Accounting & finance", icon: ChartNoAxesCombined }, { label: "E-commerce & retail", icon: ShoppingBag }, { label: "Professional services", icon: BriefcaseBusiness }, { label: "Other", icon: CircleHelp },
  ] },
  { title: "How many specialists do you need?", help: "You can always add more later.", options: [
    { label: "1 specialist", icon: UserRound }, { label: "2 to 5", icon: Users }, { label: "6 or more", icon: Users }, { label: "Not sure yet", icon: CircleHelp },
  ] },
  { title: "When would you like to start?", help: "No commitment. This just helps us plan.", options: [
    { label: "As soon as possible", icon: Zap }, { label: "Within 30 days", icon: Clock }, { label: "In 1 to 3 months", icon: CalendarDays }, { label: "Just exploring", icon: Search },
  ] },
];
const lastStep = ["Where should we send your matches?", "We’ll email profiles that match your needs.", "No spam. Your information is secure and will not be shared."];

const fieldLabels = ["Support needed", "Industry", "Team size", "When to start"];
const compactCopy = ["Get matching specialist profiles", "Work email", "Choose an option", "Find my specialist", "Sending…"];
const inlineCopy = ["Get property management profiles", "Get my specialist profiles"];
const closeInline = () => {};

export default function SpecialistFinder({ preset, onClose = closeInline, inline = false }: { preset: FinderPreset; onClose?: () => void; inline?: boolean }) {
  const { openCalendly } = useCalendly();
  const [answers, setAnswers] = useState<(string | undefined)[]>([preset.need, preset.industry]);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error" | "success">("idle");
  const modal = useRef<HTMLDivElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLElement>(null);
  const submitting = useRef(false);
  const formId = useId();
  useEffect(() => {
    if (inline) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("fs-open");
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const focusable = [...(modal.current?.querySelectorAll<HTMLElement>("button, input, select, textarea, a[href]") || [])].filter(el => !el.hasAttribute("disabled") && el.offsetParent !== null);
      const first = focusable[0], last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", handleKey);
    return () => { document.body.style.overflow = previous; document.body.classList.remove("fs-open"); document.removeEventListener("keydown", handleKey); };
  }, [onClose, inline]);
  useEffect(() => { if (!inline || status === "success") content.current?.focus({ preventScroll: true }); }, [status, inline]);
  useEffect(() => {
    if (!inline) return;
    const request = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest<HTMLAnchorElement>('a[data-property-request]');
      if (!link) return;
      event.preventDefault();
      if (!submitting.current && status !== "success") {
        const need = link.dataset.fsNeed || "Property management";
        const industry = link.dataset.fsIndustry || "Property management";
        setAnswers(previous => {
          const next = [...previous];
          if (questions[0].options.some(option => option.label === need)) next[0] = need;
          if (questions[1].options.some(option => option.label === industry)) next[1] = industry;
          return next;
        });
      }
      container.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
      content.current?.focus({ preventScroll: true });
    };
    document.addEventListener("click", request);
    return () => document.removeEventListener("click", request);
  }, [inline, status]);
  function choose(index: number, label: string) {
    setAnswers(previous => { const next = [...previous]; next[index] = label; return next; });
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || status === "success" || !event.currentTarget.reportValidity()) return;
    if (questions.some((question, i) => !question.options.some(option => option.label === answers[i]))) return;
    submitting.current = true;
    setStatus("sending");
    const payload = new FormData();
    payload.set("email", email);
    payload.set("supportType", answers[0] || "Not sure yet");
    payload.set("processDetails", ["Needs help with", "Industry", "Specialists needed", "Start"].map((label, i) => `${label}: ${answers[i] || "—"}`).join("\n"));
    payload.set("_subject", "Find my specialist");
    try {
      const response = await fetch(process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT || "https://formspree.io/f/mdaqdywp", { method: "POST", body: payload, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Submission failed");
      sendGTMEvent({ event: "generate_lead", lead_type: "general_contact" });
      setStatus("success");
    } catch { setStatus("error"); } finally { submitting.current = false; }
  }
  const filter = questions[0].options.find(option => option.label === answers[0])?.filter || "all";
  return <div className={inline ? "pm-inquiry" : "fs fs-compact"} id={inline ? "property-inquiry" : "fs"} ref={container}>
    {!inline && <div className="fs-backdrop" onClick={onClose} />}
    <div className={inline ? "pm-inquiry-inner" : "fs-box"} ref={modal} role={inline ? undefined : "dialog"} aria-modal={inline ? undefined : true} aria-labelledby={inline ? undefined : "fs-title"}>
      {!inline && <div className="fs-top"><p className="fs-title" id="fs-title">Find your specialist</p><button className="fs-x" type="button" aria-label="Close" onClick={onClose}><X size={20} /></button></div>}
      <div className={inline ? "pm-inquiry-body" : "fs-body"}><section className={status === "success" ? "fs-step fs-done" : "fs-step"} tabIndex={-1} ref={content}>
        {status === "success" ? <>
          <span className="fs-done-ic"><Check /></span><h3>You’re all set.</h3><p className="fs-help">We’ve received your answers. Our team will reply with matching profiles.</p>
          <div className="fs-done-cta"><Link className="fs-browse" href={`/our-agents?specialty=${filter}#directory`} onClick={onClose}>Browse similar agents</Link><button className="fs-cal" onClick={() => { onClose(); openCalendly(); }}>Book a call</button>{!inline && <button className="fs-close-btn" onClick={onClose}>Close</button>}</div>
        </> : <>
          <h3 id={`${formId}-title`}>{inline ? inlineCopy[0] : compactCopy[0]}</h3><p className="fs-help">{lastStep[1]}</p>
          <form className="fs-compact-form" onSubmit={submit} aria-busy={status === "sending"} aria-labelledby={`${formId}-title`}>
            <fieldset className="fs-fields" disabled={status === "sending"} aria-label="Your support needs">
              {questions.map((question, index) => <label key={question.title} className={inline && index < 2 ? "fs-full" : undefined}><span id={`${formId}-label-${index}`}>{fieldLabels[index]}</span><select aria-labelledby={`${formId}-label-${index}`} name={["need", "industry", "teamSize", "timing"][index]} required value={answers[index] || ""} onChange={event => choose(index, event.target.value)}><option value="" disabled>{compactCopy[2]}</option>{question.options.map(option => <option key={option.label}>{option.label}</option>)}</select></label>)}
              <label className="fs-full"><span>{compactCopy[1]}</span><input id={`${formId}-email`} name="email" type="email" autoComplete="email" placeholder="you@company.com" required value={email} onChange={event => setEmail(event.target.value)} /></label>
            </fieldset>
            {status === "error" && <p className="fs-err" role="alert">Couldn’t send your request. Please try again or email info@vvbridge.net.</p>}
            <button className="fs-submit" type="submit" disabled={status === "sending"}>{status === "sending" ? compactCopy[4] : inline ? inlineCopy[1] : compactCopy[3]}<ArrowRight /></button>
          </form>
          <p className="fs-note">{lastStep[2]} <Link href="/privacy" onClick={onClose}>Privacy policy</Link></p>
        </>}
      </section></div>
    </div>
  </div>;
}
