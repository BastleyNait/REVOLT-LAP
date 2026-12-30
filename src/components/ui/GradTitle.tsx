/** Heading text whose last `words` words take the brand gradient. */
export function GradTitle({ text, words = 1 }: { text: string; words?: number }) {
  const all = text.split(" ");
  return (
    <>
      {all.slice(0, -words).join(" ")} <span className="brand-grad">{all.slice(-words).join(" ")}</span>
    </>
  );
}
