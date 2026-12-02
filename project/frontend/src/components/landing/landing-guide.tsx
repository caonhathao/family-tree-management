import Link from "next/link";
import { Button } from "@/components/ui/button";

export function LandingGuide() {
  return (
    <section id={"huong-dan"} className={"mx-auto max-w-6xl px-4 py-8"}>
      <div className={"rounded-lg border p-6 text-center"}>
        <h2 className={"text-2xl font-bold"}>
          Xây cây của nhà bạn trong 4 bước
        </h2>
        <p className={"mt-2 text-muted-foreground"}>
          Đăng ký tài khoản, tạo cây gia phả, thêm thành viên và quan hệ, rồi
          mời người thân cùng dựng — mỗi thế hệ thêm một nhánh.
        </p>
        <div
          className={
            "mx-auto mt-4 grid max-w-md gap-2 sm:grid-cols-2 md:max-w-none md:grid-cols-4"
          }
        >
          <div className={"flex items-center gap-3"}>
            <span className={"font-bold"}>1</span>
            <span className={"font-semibold"}>Đăng ký tài khoản</span>
          </div>
          <div className={"flex items-center gap-3"}>
            <span className={"font-bold"}>2</span>
            <span className={"font-semibold"}>Tạo cây gia phả</span>
          </div>
          <div className={"flex items-center gap-3"}>
            <span className={"font-bold"}>3</span>
            <span className={"font-semibold"}>Thêm thành viên và quan hệ</span>
          </div>
          <div className={"flex items-center gap-3"}>
            <span className={"font-bold"}>4</span>
            <span className={"font-semibold"}>Mời người thân cùng dựng</span>
          </div>
        </div>
        <div className={"mt-4"}>
          <Button size={"lg"} asChild>
            <Link href={"/#huong-dan"}>Xem hướng dẫn từng bước</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
