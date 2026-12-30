export function Closing({
  title,
  text,
  children,
}: {
  title: string;
  text?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="band-tint">
      <div className="wrap centred reveal">
        <h2 className="display h1">{title}</h2>
        {text && <p className="lead">{text}</p>}
        <div className="actions top-actions">{children}</div>
      </div>
    </section>
  );
}
