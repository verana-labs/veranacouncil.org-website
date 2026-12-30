"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CONSENT_EVENT } from "./Analytics";

const CONSENT_KEY = "vc-cookie-consent";

export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(localStorage.getItem(CONSENT_KEY) === null);
  }, []);

  function setConsent(value: "all" | "essential") {
    try {
      localStorage.setItem(CONSENT_KEY, value);
      window.dispatchEvent(new Event(CONSENT_EVENT));
    } catch {
      console.warn("The cookie choice could not be saved in this browser.");
    }
    setShow(false);
  }

  if (!show) return null;

  return (
    <div role="dialog" aria-live="polite" aria-label="Cookie consent" className="consent">
      <div className="wrap consent-in">
        <p className="consent-text">
          We use essential cookies to run this site and, with your consent, analytics
          cookies to improve it. We do not sell data. See the{" "}
          <Link href="/privacy">Privacy Policy</Link>.
        </p>
        <div className="consent-actions">
          <button type="button" onClick={() => setConsent("all")} className="btn btn-primary">
            Accept all
          </button>
          <button
            type="button"
            onClick={() => setConsent("essential")}
            className="btn btn-secondary"
          >
            Essential only
          </button>
          <Link href="/cookies" className="btn btn-ghost">
            Preferences
          </Link>
        </div>
      </div>
    </div>
  );
}
