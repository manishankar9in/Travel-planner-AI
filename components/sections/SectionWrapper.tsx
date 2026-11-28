type SectionWrapperProps = {
  children: React.ReactNode;
  id: string;
};

export default function SectionWrapper({ children, id }: SectionWrapperProps) {
  return (
    <article
      id={id}
      className="scroll-mt-20 text-foreground bg-card border border-sand dark:border-border/60 rounded-md p-5 shadow-sm"
    >
      {children}
    </article>
  );
}
