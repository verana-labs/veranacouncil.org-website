import { Rule, type RuleId } from "@/app/components/Ledger";

export type Limit = {
  title: string;
  text?: React.ReactNode;
  rule?: RuleId;
};

export function LimitNote({ title, text, rule }: Limit) {
  return (
    <div className="limit">
      <p className="display h3">{title}</p>
      {text && <div className="limit-text">{text}</div>}
      {rule && <Rule id={rule} />}
    </div>
  );
}
