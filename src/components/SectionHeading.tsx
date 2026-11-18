interface SectionHeadingProps {
  children: string;
}

export default function SectionHeading({ children }: SectionHeadingProps) {
  return (
    <div className="mb-6">
      <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-dim uppercase mb-2">// {children}</p>
    </div>
  );
}