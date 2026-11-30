/** The 40 px square behind a company, school or issuer mark. */
export function LogoTile({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-background">
      {children}
    </span>
  );
}
