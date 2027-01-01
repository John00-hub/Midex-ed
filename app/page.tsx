import { ArrowDown, ArrowRight, ArrowUpRight, Building2, Landmark, MessageCircle, ShieldCheck } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import BrandLockup from "@/components/BrandLockup";
import OrbExperience from "@/components/OrbExperience";
import WorkGrid from "@/components/WorkGrid";
import InquiryForm from "@/components/InquiryForm";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { WHATSAPP_LINK } from "@/lib/contact";
import { getPublicSiteUrl } from "@/lib/site";

const audiences = [
  {
    icon: Building2,
    title: "Businesses & organisations",
    label: "A website with a clear purpose",
    copy: "Custom websites that explain your offer, reflect your identity and make the next step easy to find.",
  },
  {
    icon: Landmark,
    title: "Legal & professional services",
    label: "A considered digital presence",
    copy: "Clear, professional websites for firms and practices, shaped around their services, people and the questions visitors need answered.",
  },
];

const services = [
  {
    number: "01",
    name: "Custom website design",
    tag: "DISCOVERY · STRUCTURE · VISUAL DESIGN",
    copy: "A considered website experience shaped around your organisation, audience, content and brief.",
    points: ["Content and page structure", "Visual direction and layouts", "Clear review stages"],
  },
  {
    number: "02",
    name: "Corporate & business websites",
    tag: "BRANDS · TEAMS · ORGANISATIONS",
    copy: "Purpose-built websites for businesses and organisations that need a coherent, useful presence online.",
    points: ["Corporate and company sites", "Service and organisation pages", "Enquiry paths and content"],
  },
  {
    number: "03",
    name: "Legal & professional websites",
    tag: "LAW FIRMS · CONSULTANCIES · PRACTICES",
    copy: "Professional-services websites that organise firm information and help visitors understand what to do next.",
    points: ["Practice and service structure", "People and firm information", "Careful enquiry journeys"],
  },
  {
    number: "04",
    name: "Redesigns & responsive development",
    tag: "RETHINK · REBUILD · RESPONSIVE",
    copy: "Improve an existing site or develop a new responsive build, with the scope and content agreed before work begins.",
    points: ["Existing-site redesigns", "Responsive implementation", "Cross-device checks"],
  },
  {
    number: "05",
    name: "Launch & technical optimisation",
    tag: "DEPLOYMENT · ACCESSIBILITY · TECHNICAL CARE",
    copy: "Practical launch support and technical refinement for the things a website needs to work well and be maintained.",
    points: ["Deployment and handover", "Metadata and technical SEO", "Accessibility and performance checks"],
  },
];

const steps = [
  { number: "01", title: "Discovery", copy: "Understand your organisation, audience, content and requirements. Agree the purpose, boundaries and working plan before design begins." },
  { number: "02", title: "Design", copy: "Set the site structure and key journeys, then shape and review the visual direction against the agreed brief." },
  { number: "03", title: "Development", copy: "Build the approved design responsively. Check content, forms and core interactions across real viewports." },
  { number: "04", title: "Launch", copy: "Prepare deployment, review the finished site, then hand over access and practical next steps for ongoing care." },
];

const publicSiteUrl = getPublicSiteUrl();
const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": publicSiteUrl ? `${publicSiteUrl}/#organization` : undefined,
    name: "Midex Digital Studio",
    description: "An independent, remote-first website design and development studio in Nigeria, building custom websites for businesses and professional services.",
    url: publicSiteUrl,
    logo: publicSiteUrl ? `${publicSiteUrl}/apple-icon.png` : undefined,
    knowsAbout: [
      "Custom website design",
      "Website development",
      "Corporate and professional-services websites",
      "Responsive web development",
      "Website deployment and technical optimisation",
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": publicSiteUrl ? `${publicSiteUrl}/#website` : undefined,
    name: "Midex Digital Studio",
    description: "Custom website design and development from Nigeria, built for anywhere.",
    url: publicSiteUrl,
    inLanguage: "en",
    publisher: { "@type": "Organization", name: "Midex Digital Studio" },
  },
];

export default function HomePage() {
  const structuredDataText = JSON.stringify(structuredData).replace(/</g, "\\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredDataText }} />
      <main id="main">
        <a className="skip-link" href="#main-content">Skip to content</a>
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero-gridlines" aria-hidden="true" />
          <SiteHeader />
          <div className="hero-main container">
            <div className="hero-copy">
              <p className="eyebrow hero-eyebrow"><span className="live-dot" aria-hidden="true" /> Independent web design &amp; development <span className="eyebrow-divider" aria-hidden="true" /> Nigeria · remote-first</p>
              <p className="hero-brandline">Custom websites <span aria-hidden="true">·</span> design to development</p>
              <h1 id="hero-title"><span>No website yet?</span><span>Get one that helps</span><em>customers find and contact you.</em></h1>
              <p className="hero-lede">Custom websites for growing businesses. Based in Nigeria, working remotely.</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#contact">Request a quote <ArrowUpRight size={16} aria-hidden="true" /></a>
                <a className="text-link hero-work-link" href="#work">View selected work <ArrowRight size={16} aria-hidden="true" /></a>
              </div>
              <div className="hero-note"><ShieldCheck size={15} aria-hidden="true" /><span>Custom design · Responsive development · Technical care</span></div>
            </div>
            <div className="hero-art-column">
              <OrbExperience />
              <div className="hero-art-caption"><span className="caption-rule" aria-hidden="true" /> MIDEX DIGITAL STUDIO <span aria-hidden="true">·</span> drag or use arrow keys</div>
            </div>
          </div>
          <div className="hero-foot container">
            <div className="hero-disciplines"><span>Website design</span><i aria-hidden="true">·</i><span>Responsive development</span><i aria-hidden="true">·</i><span>Launch support</span></div>
            <a className="scroll-cue" href="#work">Scroll to explore <ArrowDown size={14} aria-hidden="true" /></a>
          </div>
        </section>

        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((copy) => <span className="marquee-copy" key={copy}>CUSTOM WEBSITE DESIGN <b>✳</b> RESPONSIVE DEVELOPMENT <b>✳</b> MADE IN NIGERIA · BUILT FOR ANYWHERE <b>✳</b></span>)}
          </div>
        </div>

        <section className="work-section section-pad" id="work" aria-labelledby="work-title">
          <div className="container">
            <div className="section-topline"><span className="section-index">01 / SELECTED WORK</span><span className="section-aside">Legal / hospitality / independent software</span></div>
            <div className="work-heading">
              <div><span className="work-kicker">LIVE WEBSITES · INDEPENDENT PROJECT</span><h2 id="work-title">Selected work,<br /><em>made real.</em></h2></div>
              <p>A selection of live client websites and an independent software project. Open a card to explore the published work.</p>
            </div>
            <WorkGrid />
            <div className="work-footer-note"><span className="live-dot" aria-hidden="true" /> Legal <span className="note-separator">/</span> Hospitality <span className="note-separator">/</span> Independent software</div>
          </div>
        </section>

        <section className="studio-section section-pad" id="studio" aria-labelledby="studio-title">
          <div className="container" id="main-content" tabIndex={-1}>
            <div className="section-topline"><span className="section-index">02 / THE STUDIO</span><span className="section-aside">A thoughtful process, from brief to launch</span></div>
            <div className="studio-grid">
              <div className="studio-heading-block"><span className="studio-side-label">Every website starts with clarity</span><h2 id="studio-title">Make it clear,<br /><em>make it count.</em></h2></div>
              <div className="studio-copy">
                <p className="studio-lead">A website should make your work easier to understand and your next step easier to find.</p>
                <p>We bring structure, visual design and responsive development together around the real brief, from the first conversation through launch and practical technical care.</p>
                <a href="#audiences" className="round-link" aria-label="See who the studio works with"><ArrowDown size={17} aria-hidden="true" /></a>
              </div>
            </div>
            <div className="principle-grid">
              <article className="principle"><span className="principle-number">01 <i aria-hidden="true">·</i> THE STORY</span><h3>Tell it clearly</h3><p>Help visitors understand what your organisation does and where to learn more.</p></article>
              <article className="principle"><span className="principle-number">02 <i aria-hidden="true">·</i> THE EXPERIENCE</span><h3>Make it considered</h3><p>Bring content, visual design and responsive development into one coherent site.</p></article>
              <article className="principle"><span className="principle-number">03 <i aria-hidden="true">·</i> THE NEXT STEP</span><h3>Make it useful</h3><p>Give people a clear way to explore services or make an enquiry.</p></article>
            </div>
          </div>
        </section>

        <section className="audience-section section-pad" id="audiences" aria-labelledby="audience-title">
          <div className="container">
            <div className="section-topline"><span className="section-index">03 / WHO WE WORK WITH</span><span className="section-aside">Different organisations / tailored websites</span></div>
            <div className="audience-heading"><h2 id="audience-title">Built for people<br />building <em>what&apos;s next.</em></h2><p>The right website begins with the work itself: who it needs to serve, what it needs to explain and what visitors need to find.</p></div>
            <div className="audience-grid">
              {audiences.map(({ icon: Icon, title, label, copy }, index) => (
                <article className={`audience-card audience-card-${index + 1}`} key={title}>
                  <div className="audience-card-top"><span className="audience-icon"><Icon size={21} strokeWidth={1.6} aria-hidden="true" /></span><span className="audience-index">0{index + 1} / 02</span></div>
                  <p className="audience-label">{label}</p><h3>{title}</h3><p className="audience-copy">{copy}</p>
                </article>
              ))}
            </div>
            <p className="audience-note">The studio is remote-first. Project scope, responsibilities and any ongoing support are agreed before work begins.</p>
          </div>
        </section>



        <section className="services-section section-pad" id="services" aria-labelledby="services-title">
          <div className="container">
            <div className="section-topline section-topline-light"><span className="section-index">04 / WHAT WE DO</span><span className="section-aside">Website design / development / technical care</span></div>
            <div className="services-heading"><div><span className="services-kicker">BUILT AROUND YOUR BRIEF</span><h2 id="services-title">Clear thinking.<br /><em>Strong execution.</em></h2></div><p>From discovery through launch, we agree the purpose and scope first, then design and build the website around them.</p></div>
            <div className="service-list">
              {services.map((service) => (
                <article className="service-row" key={service.number}>
                  <div className="service-row-index"><span>{service.number}</span><i aria-hidden="true">↗</i></div>
                  <div className="service-row-main"><p className="service-eyebrow">{service.tag}</p><h3>{service.name}</h3><p className="service-copy">{service.copy}</p></div>
                  <ul className="service-points">{service.points.map((point) => <li key={point}><span aria-hidden="true" />{point}</li>)}</ul>
                  <a href="#contact" className="service-link" aria-label={`Discuss ${service.name}`}><ArrowUpRight size={19} aria-hidden="true" /></a>
                </article>
              ))}
            </div>
            <p className="services-footnote">Technical checks and optimisation can improve a site’s foundations; no search-ranking, lead, revenue or performance outcome is guaranteed.</p>
          </div>
        </section>

        <section className="process-section section-pad" id="process" aria-labelledby="process-title">
          <div className="container">
            <div className="section-topline"><span className="section-index">05 / HOW WE WORK</span><span className="section-aside">Remote-first · Nigeria · GMT+1</span></div>
            <div className="process-heading"><h2 id="process-title">Four clear steps.<br /><em>One shared brief.</em></h2><p>A straightforward process, with agreed scope, purposeful review points and a clear handover.</p></div>
            <div className="process-grid">
              {steps.map((step) => <article className="process-step" key={step.number}><span className="process-number" aria-hidden="true">{step.number}</span><h3>{step.title}</h3><p>{step.copy}</p></article>)}
            </div>
            <div className="process-signoff"><span>Discovery</span><i aria-hidden="true">→</i><span>Design</span><i aria-hidden="true">→</i><span>Development</span><i aria-hidden="true">→</i><span>Launch</span></div>
          </div>
        </section>

        <section className="contact-section section-pad" id="contact" aria-labelledby="contact-title">
          <div className="container">
            <div className="section-topline"><span className="section-index">06 / START A CONVERSATION</span><span className="section-aside">The website / the audience / the purpose</span></div>
            <div className="contact-grid">
              <div className="contact-copy">
                <span className="contact-sticker" aria-hidden="true">CLEAR BRIEF<br />GOOD START <span>✳</span></span>
                <span className="contact-eyebrow">REQUEST A QUOTE</span>
                <h2 id="contact-title">Let&apos;s make<br />your next step <em>clear.</em></h2>
                <p>Tell us what you want to build or improve, who the site needs to serve and where the project stands. A few useful details are enough to prepare a tailored quote.</p>
                <div className="contact-direct-actions" aria-label="Direct contact options">
                  <a className="contact-direct-link contact-direct-link-whatsapp" href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" aria-label="Chat with Midex Digital Studio on WhatsApp"><MessageCircle size={16} aria-hidden="true" /><span>Chat on WhatsApp</span><ArrowUpRight size={14} aria-hidden="true" /></a>
                </div>
                <div className="contact-smallprint"><span className="live-dot" aria-hidden="true" /> Remote-first · Nigeria · GMT+1</div>
              </div>
              <div className="contact-form-wrap"><InquiryForm /></div>
            </div>
          </div>
        </section>

        <footer className="site-footer">
          <div className="container footer-main">
            <BrandLockup footer />
            <p>Made in Nigeria.<br />Built for anywhere.</p>
            <a className="footer-top-link" href="#top">Back to the top <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
          <div className="container footer-legal"><span>© {new Date().getFullYear()} Midex Digital Studio</span><span>Independent · Remote-first · Nigeria · GMT+1</span><span>Website design / development</span></div>
        </footer>
        <WhatsAppFloat />
      </main>
    </>
  );
}
