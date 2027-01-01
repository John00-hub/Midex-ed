import Image from "next/image";

type BrandLockupProps = {
  footer?: boolean;
  onClick?: () => void;
};

export default function BrandLockup({ footer = false, onClick }: BrandLockupProps) {
  return (
    <a
      className={`brand${footer ? " footer-brand" : ""}`}
      href="#top"
      aria-label="Midex Digital Studio, home"
      onClick={onClick}
    >
      <Image className="brand-symbol-image" src="/images/brand/midex-monogram.png" alt="" width={52} height={42} priority={!footer} unoptimized />
      <span className="brand-wordmark">
        <span className="brand-name">Midex</span>
        <span className="brand-descriptor">Digital Studio</span>
      </span>
    </a>
  );
}
