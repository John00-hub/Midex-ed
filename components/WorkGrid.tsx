import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

type WorkItem = {
  number: string;
  name: string;
  type: string;
  description: string;
  image: string;
  alt: string;
  href: string;
  status: string;
  linkLabel: string;
  tone: string;
  wide?: boolean;
};

const work: WorkItem[] = [
  {
    number: "01",
    name: "Timeout Restaurant",
    type: "HOSPITALITY · ABUJA",
    description: "A restaurant website with published menu information and an online ordering route.",
    image: "/images/work/timeout-live-site.webp",
    alt: "The Timeout Restaurant website homepage, featuring its menu and ordering options",
    href: "https://timeout.com.ng",
    status: "Live website",
    linkLabel: "Visit the Timeout Restaurant website",
    tone: "peach",
  },
  {
    number: "02",
    name: "Acefields Attorneys",
    type: "LEGAL · NIGERIA",
    description: "A public website for a Nigerian law firm, presenting its published practice areas, firm information and consultation route.",
    image: "/images/work/acefields-live-site.webp",
    alt: "The Acefields Attorneys website homepage and its published practice information",
    href: "https://acefieldsattorneys.com.ng",
    status: "Live website",
    linkLabel: "Visit the Acefields Attorneys website",
    tone: "warm",
  },
  {
    number: "03",
    name: "Ubique Legal",
    type: "LEGAL · NIGERIA",
    description: "A public law-firm website with published practice, team and location sections.",
    image: "/images/work/ubique-live-site.webp",
    alt: "The Ubique Legal website homepage and its firm information",
    href: "https://ubiquelegal.com.ng",
    status: "Live website",
    linkLabel: "Visit the Ubique Legal website",
    tone: "lilac",
  },
  {
    number: "04",
    name: "Libra Chambers",
    type: "LEGAL · IBADAN, NIGERIA",
    description: "A published chambers website presenting firm information, practice areas and ways to enquire.",
    image: "/images/work/libra-practice-panel.webp",
    alt: "A justice statue and practice-areas panel on the Libra Chambers homepage",
    href: "https://librachambers.com.ng",
    status: "Live website",
    linkLabel: "Visit the Libra Chambers website",
    tone: "blue",
  },
  {
    number: "05",
    name: "FormFlow",
    type: "PERSONAL SOFTWARE · OPEN SOURCE",
    description: "A personal message-board project. Its repository describes Flask and PostgreSQL, an Nginx reverse proxy, an Oracle Cloud deployment and a GitHub Actions workflow.",
    image: "/images/work/formflow-architecture.svg",
    alt: "FormFlow project illustration showing a message-board interface and its publishing flow",
    href: "https://github.com/midex653/Formflow",
    status: "Independent project",
    linkLabel: "View the FormFlow source repository",
    tone: "formflow",
    wide: true,
  },
];

export default function WorkGrid() {
  return (
    <div className="work-grid">
      {work.map((item) => (
        <article className={`work-card work-card-${item.tone}${item.wide ? " work-card-wide" : ""}`} key={item.number}>
          <a className="work-visual" href={item.href} target="_blank" rel="noopener noreferrer" aria-label={item.linkLabel}>
            <Image src={item.image} alt={item.alt} fill sizes={item.wide ? "(max-width: 700px) 92vw, 540px" : "(max-width: 700px) 92vw, (max-width: 1100px) 45vw, 540px"} />
            <span className="work-open" aria-hidden="true"><ArrowUpRight size={20} /></span>
            <span className="work-status">{item.status} <span aria-hidden="true">↗</span></span>
          </a>
          <div className="work-details">
            <div className="work-title-row">
              <div><span className="work-meta">{item.number} / {item.type}</span><h3>{item.name}</h3></div>
              <a href={item.href} target="_blank" rel="noopener noreferrer" className="work-arrow" aria-label={item.linkLabel}><ArrowUpRight size={19} aria-hidden="true" /></a>
            </div>
            <p>{item.description}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
