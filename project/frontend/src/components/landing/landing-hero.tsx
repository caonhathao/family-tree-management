import { LandingTree } from "./landing-tree";

export function LandingHero() {
  return (
    <section className={"mx-auto max-w-6xl px-4 py-12 lg:py-18"}>
      <div className={"grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-14"}>
        <div>
          <h1 className={"text-4xl font-extrabold leading-tight md:text-5xl"}>
            Gìn giữ hồn cốt gia đình
            <br />
            Nối dài sợi dây huyết thống
          </h1>
          <p className={"mt-4 text-muted-foreground"}>
            Gia phả giúp bạn dựng cây gia đình, gắn ảnh và kỷ niệm của từng
            người, rồi mời người thân cùng xem và cùng viết tiếp qua từng thế
            hệ.
          </p>
        </div>
        <div
          className={
            "min-h-[22rem] overflow-hidden rounded-xl border bg-muted p-4 lg:min-h-[26rem]"
          }
        >
          <span
            className={
              "inline-block rounded bg-background px-2 py-1 text-xs text-muted-foreground"
            }
          >
            Nhà họ Nguyễn – Trần
          </span>
          <div className={"mt-3"}>
            <LandingTree />
          </div>
        </div>
      </div>
    </section>
  );
}
