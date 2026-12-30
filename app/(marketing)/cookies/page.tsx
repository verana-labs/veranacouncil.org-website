import type { Metadata } from "next";
import { LegalContents } from "@/app/components/LegalContents";
import { PageHero } from "@/app/components/PageHero";

export const metadata: Metadata = {
  title: "Cookies",
  description:
    "How veranacouncil.org uses cookies: essential only by default, consent-gated analytics, no ad networks or cross-site trackers.",
};

const SECTIONS = [
  { id: "what-we-set", label: "What we set" },
  { id: "what-we-do-not-do", label: "What we do not do" },
  { id: "changing-your-choice", label: "Changing your choice" },
];

export default function CookiesPage() {
  return (
    <>
      <PageHero title="Cookie Policy" lead="Last updated on 30 December 2026" />

      <article className="wrap console-band split legal">
        <div className="prose-body">
        <p>
          We keep cookies to a minimum. The site runs on essential storage only,
          and any analytics are loaded only after you consent.
        </p>

        <h2 id="what-we-set">What we set</h2>
        <ul>
          <li>
            <strong>Consent preference</strong>: your choice from the cookie
            banner is stored under <code>vc-cookie-consent</code> in your
            browser&rsquo;s <code>localStorage</code>. It is not a cookie, is not
            transmitted to any server, and is scoped to this site only.
          </li>
          <li>
            <strong>Theme &amp; UI preferences</strong>: your light/dark choice
            (<code>vc-theme</code>) and dismissed announcement are likewise stored
            in <code>localStorage</code>.
          </li>
          <li>
            <strong>Analytics (optional)</strong>: if you select{" "}
            <em>Accept all</em>, a privacy-respecting analytics tag may set
            first-party cookies to count pageviews. Choosing{" "}
            <em>Essential only</em> sets none. The specific provider is listed in
            the <a href="/privacy">Privacy Policy</a> once finalized.
          </li>
        </ul>

        <h2 id="what-we-do-not-do">What we do not do</h2>
        <ul>
          <li>No ad networks or cross-site trackers.</li>
          <li>No third-party captcha or anti-bot cookies (anti-abuse is server-side).</li>
          <li>No selling or sharing of data.</li>
        </ul>

        <h2 id="changing-your-choice">Changing your choice</h2>
        <p>
          Clear site data for veranacouncil.org in your browser to reset the
          banner on your next visit, or use the <em>Preferences</em> link in the
          banner. See the <a href="/privacy">Privacy Policy</a> for full detail.
        </p>
        </div>
        <LegalContents sections={SECTIONS} />
      </article>
    </>
  );
}
