import Link from "next/link";
import { FooterMark } from "@/app/components/FooterMark";
import { CouncilLogo } from "@/app/components/Logo";

type FooterLink = { label: string; href: string };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Council",
    links: [
      { label: "About", href: "/about" },
      { label: "Governance", href: "/council-bodies" },
      { label: "Members", href: "/members" },
      { label: "Public record", href: "/news" },
      {
        label: "Governance documents",
        href: "https://github.com/verana-labs/verana-council-gov",
      },
    ],
  },
  {
    title: "Take part",
    links: [
      { label: "What a seat involves", href: "/join" },
      { label: "Apply for a seat", href: "/apply" },
      { label: "Your account", href: "/account" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Verana",
    links: [
      { label: "verana.io", href: "https://verana.io" },
      { label: "Verana Foundation", href: "https://veranafoundation.org" },
      { label: "Documentation", href: "https://docs.verana.io" },
      { label: "GitHub", href: "https://github.com/verana-labs" },
    ],
  },
];

const LEGAL: FooterLink[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Cookies", href: "/cookies" },
];

function FootLink({ label, href }: FooterLink) {
  if (href.startsWith("/"))
    return (
      <Link href={href} className="foot-link">
        {label}
      </Link>
    );
  return (
    <a href={href} target="_blank" rel="noopener" className="foot-link">
      {label}
    </a>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer on-dark">
      <div className="wrap">
        <div className="foot-top">
          <div className="foot-brand">
            <CouncilLogo />
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h2 className="foot-title">{col.title}</h2>
              <ul>
                {col.links.map((l) => (
                  <li key={l.label}>
                    <FootLink {...l} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="foot-legal">
          <p>
            © Verana Council Association (in formation, stewarded by{" "}
            <a href="https://2060.io" target="_blank" rel="noopener" className="underline underline-offset-4">
              2060 OÜ
            </a>
            )
          </p>
          <ul className="foot-policies">
            {LEGAL.map((l) => (
              <li key={l.label}>
                <FootLink {...l} />
              </li>
            ))}
          </ul>
        </div>
        <FooterMark />
      </div>
    </footer>
  );
}
