import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/app/components/Closing";
import { Facts, Rule, type RuleId } from "@/app/components/Ledger";
import { PublicTop } from "@/app/components/PublicTop";

export const metadata: Metadata = {
  title: "About",
  description:
    "How the Verana Council is set up: a non-profit Swiss association in formation, with one vote per member, and limits written into its framework.",
};

const LIMITS: { title: string; text?: string; rule: RuleId }[] = [
  {
    title: "Freeze or seize a balance",
    text: "Nor reverse a transaction, or remove an account from the network.",
    rule: "NGF-POW-12",
  },
  {
    title: "Overrule another ecosystem",
    text: "It cannot approve or veto its rules either.",
    rule: "NGF-POW-7",
  },
  { title: "Issue or own the VNA token", rule: "NGF-POW-9" },
  { title: "Be controlled by one company", text: "Nor by a single group.", rule: "NGF-POW-10" },
  { title: "Write the standards", rule: "NGF-POW-5" },
  { title: "Sell products or services", rule: "NGF-POW-6" },
  { title: "Give grants", text: "Nor guarantee a participant’s finances.", rule: "NGF-POW-8" },
  {
    title: "Take on other powers",
    text: "Its powers on the network are a closed list.",
    rule: "NGF-POW-3",
  },
];

export default function AboutPage() {
  return (
    <>
      <PublicTop
        plate={{
          name: "about",
          alt: "The ring table with its 25 chairs on open grassland, hills behind.",
        }}
        title="How the Council is set up"
        lead="The Verana Council Association is a non-profit Swiss association (Verein), in formation. It will govern the Verana network. Its members will run the servers, called validators, that secure it."
        limit={{
          title: "It is not registered yet",
          text: "Until the association is incorporated, 2060\u00a0OÜ represents it.",
        }}
      />

      <section className="wrap band">
        <div className="aside-left">
          <h2 className="display h2">What it is there to govern</h2>
          <div className="stack copy">
            <p>
              Verana is a public network, in preparation. People, organizations, services and
              AI agents will use it to prove who they are and check each other.
            </p>
            <p>
              The Council will govern only what every ecosystem shares: common rules, network
              settings, budgets, software upgrades, and the basic credentials that identify
              organizations and services.
            </p>
            <p>
              An ecosystem is a group with its own rules. Anyone can create one without
              Council approval. <Rule id="NGF-PRIN-3" />
            </p>
            <p>
              <a href="https://verana.io" target="_blank" rel="noopener" className="link link-block">
                See how Verana works
              </a>
            </p>
          </div>
        </div>
      </section>

      <section id="limits" className="wrap band">
        <div className="on-dark cannot">
          <h2 className="display h1">What the Council cannot do</h2>
          <p className="lead">
            These limits come from the draft Network Governance Framework (0.4), not in force
            yet.
          </p>
          <ul className="duties limits">
            {LIMITS.map((l) => (
              <li key={l.rule}>
                <div>
                  <h3 className="display h3">{l.title}</h3>
                  {l.text && <p>{l.text}</p>}
                </div>
                <Rule id={l.rule} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="steward" className="wrap band">
        <div className="intro">
          <h2 className="display h2">What the steward, 2060&nbsp;OÜ, does</h2>
          <p>The role ends at the public launch (mainnet).</p>
        </div>
        <Facts
          rows={[
            {
              term: "Pays until launch",
              detail:
                "The association’s costs: legal drafting, incorporation, this platform and administration. After launch, a budget paid from network fees is planned to fund the Council, which must publish an account of it every year.",
            },
            {
              term: "Prepares",
              detail: (
                <>
                  Checks applications and opens admission ballots. Every steward act must be
                  published on the{" "}
                  <Link href="/news" className="link">
                    public record
                  </Link>
                  .
                </>
              ),
              rule: "NGF-TRAN-2",
            },
            {
              term: "Designates",
              detail:
                "The draft let it seat the first three members without a ballot, with published reasons. 2060 OÜ was seated this way. The draft says that power ended with the fourth application: since then, only the members’ vote decides. It accepts Observers until incorporation.",
              rule: "NGF-TRAN-1",
            },
            {
              term: "Votes",
              detail: "As the first seated member, with one vote like any other.",
              rule: "NGF-TRAN-2",
            },
          ]}
        />
      </section>

      <Closing title="What a seat involves" text="One vote, one validator node, no dues.">
        <Link href="/join" className="btn btn-primary">
          Read the details
        </Link>
        <Link href="/council-bodies" className="btn btn-secondary">
          How the Council decides
        </Link>
      </Closing>
    </>
  );
}
