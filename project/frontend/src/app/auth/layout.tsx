const AuthLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <div className={"grid min-h-screen w-full grid-cols-1 lg:grid-cols-2"}>
      <aside
        className={
          "hidden bg-primary/5 p-10 lg:flex lg:flex-col lg:justify-between"
        }
      >
        <div className={"flex items-center gap-2 font-semibold text-primary"}>
          <span className={"text-lg"}>Gia phả</span>
        </div>
        <div className={"space-y-4"}>
          <h2 className={"text-3xl font-bold leading-tight"}>
            Trở về đúng nhánh của mình.
          </h2>
          <p className={"text-sm text-muted-foreground"}>
            Lưu giữ gia phả, kết nối thế hệ, chia sẻ ký ức với người thân.
          </p>
          <div
            className={
              "mt-6 h-40 w-full rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)]"
            }
            aria-hidden={"true"}
          />
        </div>
        <p className={"text-xs text-muted-foreground"}>© Gia phả</p>
      </aside>
      <main className={"flex items-center justify-center p-6"}>{children}</main>
    </div>
  );
};
export default AuthLayout;
