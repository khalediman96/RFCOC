export function SectorSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="gateway-sector">
      <div className="gateway-sector__panel">
        <h2 className="gateway-sector__title">
          <span className="gateway-sector__title-mark" aria-hidden />
          {title}
        </h2>
        <div className="gateway-sector__cards">{children}</div>
      </div>
    </section>
  );
}