export function LegalContents({
  sections,
}: {
  sections: { id: string; label: string }[];
}) {
  return (
    <nav className="legal-contents" aria-label="On this page">
      <p className="text-muted">On this page</p>
      <ul className="lines mt-3">
        {sections.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} className="record-link">
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
