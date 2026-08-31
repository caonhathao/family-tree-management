import Footer from "@/app/(public)/_components/footer";
import { HeaderServer } from "@/app/(public)/_components/header-server";
import { BottomNavBar } from "@/app/(public)/_components/sections/bottom-nav";

const HomeLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <div className={"relative w-full flex flex-col"}>
      <HeaderServer />
      <main className={"flex-1 w-full"}>{children}</main>
      <Footer />
      <BottomNavBar />
    </div>
  );
};
export default HomeLayout;
