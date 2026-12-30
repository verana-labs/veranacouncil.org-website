import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact the Verana Council about a seat, observer status, credential participants, governance or press.",
};

export default function ContactPage() {
  return (
    <section className="wrap page-top contact">
        <div className="contact-intro">
          <h1 className="display h1">Talk to the Council</h1>
          <p className="lead">Ask about a seat before you apply, or about anything else.</p>
        </div>
        <div className="tile contact-form">
          <ContactForm />
        </div>
        <dl className="contact-details">
          <div>
            <dt className="display h3">Who you are talking to</dt>
            <dd>
              Verana Council Association, in formation, represented by 2060&nbsp;OÜ. Narva mnt
              5, 10117 Tallinn, Estonia. Registry code 16853041. The Council has no registration
              of its own until it is incorporated.
            </dd>
          </div>
          <div>
            <dt className="display h3">Privacy</dt>
            <dd>
              Messages are confidential while the Council is in formation. See the{" "}
              <Link href="/privacy" className="link">
                Privacy Policy
              </Link>
              . For a privacy request, choose <em>General inquiry</em> and start your message with
              &ldquo;Legal:&rdquo;.
            </dd>
          </div>
          <div>
            <dt className="display h3">Press</dt>
            <dd>
              For logos and a short description, choose <em>Press or analyst</em>.
            </dd>
          </div>
        </dl>
    </section>
  );
}
