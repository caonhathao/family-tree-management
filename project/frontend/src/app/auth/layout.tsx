const AuthLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <div className="grid min-h-screen w-full grid-cols-1 lg:grid-cols-2">
      <aside className="hidden bg-primary/5 p-10 lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-2 font-semibold text-primary">
          <span>Gia phả</span>
        </div>
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Trở về đúng nhánh của mình.</h2>
        </div>
      </aside>
      <main className="flex items-center justify-center p-6">{children}</main>
    </div>
  );
};
export default AuthLayout;

