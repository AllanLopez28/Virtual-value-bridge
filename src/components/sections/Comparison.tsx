import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";

const comparisonData = [
    {
      factor: "Time zone",
      vvb: "Same as U.S. (CST)",
      offshore: "10-13 hour offset",
    },
    {
      factor: "English fluency",
      vvb: "Native / near-native, neutral accent",
      offshore: "Variable, often heavy accent",
    },
    {
      factor: "Founder oversight",
      vvb: "Founders on every account",
      offshore: "Account managers, high turnover",
    },
    {
      factor: "Replacement guarantee",
      vvb: "Free replacement, no long-term contract",
      offshore: "Long contracts, fees to switch",
    },
    {
      factor: "Software training",
      vvb: "AppFolio, Buildium, RentManager",
      offshore: "Generalist, learns on your time",
    },
    {
      factor: "Cultural alignment",
      vvb: "U.S.-centric work style",
      offshore: "Often misaligned expectations",
    },
    {
      factor: "Onboarding speed",
      vvb: "Curated profiles in ~5 days",
      offshore: "Weeks of screening",
    },
  ];

const copy = ["BUYER’S GUIDE", "Nearshore vs. offshore", "virtual assistants.", "The honest comparison. If you’ve been burned by offshore agencies or generic VA platforms, here’s what changes with a nearshore partner.", "Factor", "Virtual Value Bridge", "Nearshore · El Salvador", "Typical Offshore VAs", "India / Philippines agencies", "Calculate your savings", "Explore our services", "See how it works"];

const guide = [
  {
    title: "What is the difference between nearshore and offshore?",
    paragraphs: [
      "Nearshore staffing places your specialist in a nearby country with working hours that overlap yours. Virtual Value Bridge specialists work from San Salvador, El Salvador, during U.S. business hours, backed by an on-site team.",
      "Offshore staffing places your assistant in a country far from the U.S., often with a large time difference. Work is commonly handed off at the end of your day and returned the next morning.",
    ],
  },
  {
    title: "Why time-zone overlap matters.",
    paragraphs: [
      "Roles that involve live calls, quick questions, same-day changes or customer conversations depend on being online at the same time as your team. With overlapping hours, your specialist can join meetings, answer customers while they are waiting and fix issues before the day ends.",
      "Offshore teams can still work well for tasks that do not need real-time contact, such as overnight processing or work that can wait until the next day. The right choice depends on how much of the role happens live.",
    ],
  },
  {
    title: "Look at the full cost, not only the hourly rate.",
    paragraphs: [
      "The hourly rate is only part of the cost. Also count the time your team spends on handoffs, rework, re-explaining tasks, onboarding a replacement and managing around a time difference. Contract length and switching fees matter too.",
    ],
  },
];
const checklist = [
  "Will the specialist work during my business hours?",
  "Who supports the specialist day to day, and who do I contact when something goes wrong?",
  "What happens if the specialist isn’t the right fit? Is there a replacement policy?",
  "Am I locked into a long-term contract or switching fees?",
  "Has the specialist worked with my software, or will they learn it on my time?",
  "Can I speak with the people who run the company?",
];
const faqs = [
  { title: "Where are Virtual Value Bridge specialists based?", description: "Every specialist works from our office in San Salvador, El Salvador, backed by an on-site team, and works U.S. business hours." },
  { title: "Are nearshore virtual assistants bilingual?", description: "Virtual Value Bridge specialists are bilingual in English and Spanish, which helps if you serve Spanish-speaking customers, vendors or staff." },
  { title: "Is nearshore more expensive than offshore?", description: "Rates vary by provider and role. Compare the total cost, including management time and rework, and use our savings calculator to compare a dedicated specialist with a local hire." },
  { title: "What if the specialist isn’t the right fit?", description: "We offer a free replacement, and there is no long-term contract." },
];

export default function Comparison() {
 return <><section className="comparison-page"><div className="simple-page-title"><p className="eyebrow">{copy[0]}</p><h1>{copy[1]} <em>{copy[2]}</em></h1><p>{copy[3]}</p></div><div className="comparison-scroll"><table><caption className="sr-only">Virtual Value Bridge compared with typical offshore virtual assistants</caption><thead><tr><th scope="col">{copy[4]}</th><th scope="col">{copy[5]}<small>{copy[6]}</small></th><th scope="col">{copy[7]}<small>{copy[8]}</small></th></tr></thead><tbody>{comparisonData.map(item=><tr key={item.factor}><th scope="row">{item.factor}</th><td><span><Check aria-hidden="true" />{item.vvb}</span></td><td><span><X aria-hidden="true" />{item.offshore}</span></td></tr>)}</tbody></table></div><Link className="ag-btn" href="/calculator">{copy[9]}<ArrowRight size={16} /></Link></section>
  <section className="seo-content">
   {guide.map(item => <div key={item.title}><h2>{item.title}</h2>{item.paragraphs.map(text => <p key={text}>{text}</p>)}</div>)}
   <h2>Questions to ask any staffing provider.</h2>
   <ul className="seo-checklist">{checklist.map(item => <li key={item}>{item}</li>)}</ul>
   <h2>Questions about nearshore virtual assistants.</h2>
   {faqs.map(faq => <details key={faq.title}><summary>{faq.title}</summary><p>{faq.description}</p></details>)}
   <div className="ag-cta"><Link className="ag-btn" href="/services">{copy[10]}</Link><Link className="ag-btn-o" href="/how-it-works">{copy[11]}</Link></div>
  </section></>;
}
