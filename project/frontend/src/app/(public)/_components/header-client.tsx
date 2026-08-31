import { Navigation } from "./navigation-menu";
import { UserMenu } from "./user-menu";
import { IUserSession } from "@/types/auth.types";
import { ApiResponse } from "@/types/api.types";
import { MdOutlineSearch } from "react-icons/md";
import { IoPersonOutline } from "react-icons/io5";
import Link from "next/link";

const HeaderClient = ({
  user,
}: {
  user: IUserSession | ApiResponse<IUserSession, unknown> | null;
}) => {
  const isLoggedIn = !!user;

  return (
    <header
      className={
        "sticky top-0 z-50 bg-surface/80 backdrop-blur-md dark:bg-surface-container/80 border-b border-outline-variant/30"
      }
    >
      <div
        className={
          "flex justify-between items-center px-container-padding-mobile md:px-container-padding-desktop max-w-[1440px] mx-auto h-20"
        }
      >
        <Navigation />

        {/* right side */}
        <div className={"flex items-center gap-3"}>
          {/* login / user */}
          {isLoggedIn ? (
            <UserMenu
              session={user}
              className={"flex flex-row gap-3 items-center"}
            />
          ) : (
            <Link
              href={"/auth?mode=login"}
              className={
                "inline-flex items-center gap-2 bg-primary text-on-primary text-label-md px-6 py-2.5 rounded-full hover:bg-primary-container transition-colors"
              }
            >
              <IoPersonOutline size={18} />
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
export default HeaderClient;
