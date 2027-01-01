"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { WHATSAPP_LINK } from "@/lib/contact";

export default function WhatsAppFloat() {
  const [contactVisible, setContactVisible] = useState(false);

  useEffect(() => {
    const contactSection = document.getElementById("contact");
    if (!contactSection || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => setContactVisible(entry.isIntersecting),
      { threshold: 0.05 },
    );

    observer.observe(contactSection);
    return () => observer.disconnect();
  }, []);

  return (
    <a
      className={`whatsapp-float${contactVisible ? " is-hidden" : ""}`}
      href={WHATSAPP_LINK}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Midex Digital Studio on WhatsApp"
      tabIndex={contactVisible ? -1 : 0}
      aria-hidden={contactVisible}
    >
      <MessageCircle size={19} aria-hidden="true" />
      <span>Chat on WhatsApp</span>
      <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );
}
