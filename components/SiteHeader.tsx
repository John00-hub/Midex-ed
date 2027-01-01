"use client";

import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import BrandLockup from "@/components/BrandLockup";

const links = [
  { href: "#work", label: "Work" },
  { href: "#studio", label: "Studio" },
  { href: "#services", label: "Services" },
  { href: "#process", label: "Process" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const closeMenu = () => setOpen(false);

  return (
    <header className="site-header container">
      <BrandLockup onClick={closeMenu} />

      <nav className="desktop-nav" aria-label="Primary navigation">
        {links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
      </nav>

      <a className="header-cta" href="#contact">Request a quote <ArrowUpRight size={15} aria-hidden="true" /></a>

      <button
        className="menu-toggle"
        type="button"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        onClick={() => setOpen((current) => !current)}
      >
        {open ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
      </button>

      <nav className={`mobile-nav${open ? " is-open" : ""}`} id="mobile-navigation" aria-label="Mobile navigation" inert={!open}>
        {links.map((link) => <a key={link.href} href={link.href} onClick={closeMenu}>{link.label}</a>)}
        <a className="mobile-nav-cta" href="#contact" onClick={closeMenu}>Request a quote <ArrowUpRight size={16} aria-hidden="true" /></a>
      </nav>
    </header>
  );
}
