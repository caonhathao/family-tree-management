import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import SidebarGroupClient from "./_components/sidebar/sidebar-group-client";
import { SidebarGroupServer } from "./_components/sidebar/sidebar-group-server";

export const dynamic = "force-dynamic";

const GroupLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <div
      className={"w-full h-full bg-background text-on-surface overflow-hidden"}
    >
      <SidebarProvider>
        <SidebarGroupServer>
          {(groups) => <SidebarGroupClient data={groups} />}
        </SidebarGroupServer>
        <SidebarInset className={"overflow-hidden p-0"}>
          <main className={"h-full max-h-screen overflow-hidden"}>
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
};
export default GroupLayout;

