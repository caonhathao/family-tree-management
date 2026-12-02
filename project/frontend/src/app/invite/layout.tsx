const InviteLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div
      className={
        "min-h-screen w-full bg-[var(--brand-surface)] flex items-center justify-center p-4"
      }
    >
      <div className={"w-full max-w-md space-y-4"}>
        <div
          className={
            "flex items-center justify-center gap-2 font-semibold text-primary"
          }
        >
          <span className={"text-lg"}>Gia phả</span>
        </div>
        {children}
      </div>
    </div>
  );
};
export default InviteLayout;
