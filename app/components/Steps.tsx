type StepsProps = {
  steps: { title: string; text: React.ReactNode }[];
  className?: string;
};

export function Steps({ steps, className = "" }: StepsProps) {
  return (
    <ol className={`steps ${className}`}>
      {steps.map((s, i) => (
        <li key={s.title}>
          <span className="display h2 steps-number" aria-hidden="true">
            {i + 1}
          </span>
          <h3 className="display h3">{s.title}</h3>
          <p>{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
