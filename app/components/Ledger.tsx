const NGF =
  "https://github.com/verana-labs/verana-council-gov/blob/main/network-gf/network-governance-framework.md";

const SECTIONS = {
  "NGF-GOV-4": "32-two-governance-layers",
  "NGF-GOV-5": "32-two-governance-layers",
  "NGF-GOV-11": "34-committees-delegation-and-vacancy-fallback",
  "NGF-GOV-14": "35-anti-capture-related-parties-and-change-of-control",
  "NGF-GOV-19": "37-continuity-and-wind-down",
  "NGF-POW-3": "52-closure",
  "NGF-POW-5": "53-hard-limits",
  "NGF-POW-6": "53-hard-limits",
  "NGF-POW-7": "53-hard-limits",
  "NGF-POW-8": "53-hard-limits",
  "NGF-POW-9": "53-hard-limits",
  "NGF-POW-10": "53-hard-limits",
  "NGF-POW-12": "53-hard-limits",
  "NGF-PRIN-2": "4-principles",
  "NGF-PRIN-3": "4-principles",
  "NGF-VAL-2": "91-eligibility-and-duty",
  "NGF-VAL-3": "91-eligibility-and-duty",
  "NGF-VAL-5": "92-operational-duties",
  "NGF-VAL-7": "92-operational-duties",
  "NGF-VAL-8": "92-operational-duties",
  "NGF-VAL-9": "93-delegated-operation",
  "NGF-VAL-10": "94-terms-renewal-and-exit",
  "NGF-VAL-11": "94-terms-renewal-and-exit",
  "NGF-VAL-13": "96-node-software-and-source-availability",
  "NGF-VAL-14": "96-node-software-and-source-availability",
  "NGF-VAL-15": "93-delegated-operation",
  "NGF-VAL-17": "92-operational-duties",
  "NGF-TRAN-1": "141-the-steward-period",
  "NGF-TRAN-2": "141-the-steward-period",
  "NGF-TRAN-7": "143-ratification-and-cutover",
} as const;

export type RuleId = keyof typeof SECTIONS;

export const ruleHref = (id: RuleId) => `${NGF}#${SECTIONS[id]}`;

export function Rule({ id }: { id: RuleId }) {
  return (
    <a
      href={ruleHref(id)}
      target="_blank" rel="noopener"
      className="rule-ref"
      title="Network Governance Framework, draft 0.4"
    >
      {id}
    </a>
  );
}

export type Fact = {
  term: string;
  detail: React.ReactNode;
  rule?: RuleId | RuleId[];
};

export function Facts({ rows }: { rows: Fact[] }) {
  return (
    <dl className="duties">
      {rows.map((r) => (
        <div key={r.term}>
          <dt className="display h3">{r.term}</dt>
          <dd>
            {r.detail}
            {r.rule && (
              <span className="rule-refs">
                {[r.rule].flat().map((id) => (
                  <Rule key={id} id={id} />
                ))}
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
