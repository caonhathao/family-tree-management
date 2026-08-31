"use client";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  fadeInUpVariants,
  staggerContainerVariants,
} from "@/configs/animation/variants.amin";
import { navigateTo } from "@/lib/utils/navigate.utils";
import { MdGroup, MdMenuBook, MdEvent, MdAccountTree } from "react-icons/md";
import Image from "next/image";
import background from "../../../../../public/img/background.jpg";
import ScrollToTop from "../scroll-to-top-btn";
import { cn } from "@/lib/utils";

const stats = [
  { icon: MdGroup, value: "128+", label: "Thành viên" },
  { icon: MdMenuBook, value: "43+", label: "Kỷ niệm" },
  { icon: MdEvent, value: "17+", label: "Sự kiện quan trọng" },
  { icon: MdAccountTree, value: "5", label: "Thế hệ" },
];

const HomeSections = () => {
  const router = useRouter();

  return (
    <>
      <ScrollToTop />

      {/* ===== Hero ===== */}
      <section
        className={
          "relative w-full min-h-[80vh] flex items-center pt-16 pb-24 overflow-hidden"
        }
      >
        {/* background image */}
        <div className={"absolute inset-0"}>
          <Image
            src={background}
            alt={"Nền gia phả"}
            fill
            sizes={"100vw"}
            priority
            className={"object-cover object-center opacity-90"}
          />
        </div>
        {/* gradient overlays */}
        <div
          className={
            "absolute inset-0 bg-linear-to-r from-surface via-surface/80 to-transparent"
          }
        />
        <div
          className={
            "absolute inset-0 bg-linear-to-t from-surface via-transparent to-transparent"
          }
        />

        <div
          className={
            "relative z-10 w-full max-w-360 mx-auto px-container-padding-mobile md:px-container-padding-desktop"
          }
        >
          <motion.div
            className={"max-w-2xl"}
            variants={staggerContainerVariants}
            initial={"offscreen"}
            whileInView={"onscreen"}
            viewport={{ once: true, amount: 0.2 }}
          >
            <motion.h1
              variants={fadeInUpVariants}
              className={
                "text-[2rem] md:text-[3rem] lg:text-[3rem] font-bold text-primary mb-6 leading-tight"
              }
            >
              Lưu giữ cội nguồn
              <br />
              Kết nối yêu thương
            </motion.h1>
            <motion.p
              variants={fadeInUpVariants}
              className={"text-lg text-on-surface-variant mb-10 max-w-xl"}
            >
              Heritage Garden giúp bạn số hóa gia phả, lưu giữ những câu chuyện,
              gương mặt và giá trị đạo đức mà ông cha đã dày công xây dựng — để
              thế hệ mai sau luôn biết mình đến từ đâu.
            </motion.p>
            <motion.div
              variants={fadeInUpVariants}
              className={"flex flex-wrap gap-4 mb-16"}
            >
              <button
                type={"button"}
                onClick={() => navigateTo({ router, url: "/group" })}
                className={
                  "bg-primary text-on-primary px-8 py-3 rounded-full hover:bg-primary-container shadow-md hover:-translate-y-0.5 transition-all"
                }
              >
                Khám phá gia phả
              </button>
              <button
                type={"button"}
                onClick={() => navigateTo({ router, url: "/features" })}
                className={
                  "bg-transparent border-2 border-primary text-primary px-8 py-3 rounded-full hover:bg-primary-container/20 transition-colors"
                }
              >
                Tìm hiểu thêm
              </button>
            </motion.div>
          </motion.div>

          {/* ===== Stats strip ===== */}
          <motion.div
            variants={staggerContainerVariants}
            initial={"offscreen"}
            whileInView={"onscreen"}
            viewport={{ once: true, amount: 0.2 }}
            className={cn(
              "grid grid-cols-2 md:grid-cols-4 gap-6",
              "bg-surface/60 backdrop-blur-md p-6 rounded-2xl border border-outline-variant/30 shadow-[0_4px_20px_rgba(21,66,18,0.04)]",
              "w-[60%]",
            )}
          >
            {stats.map((stat) => (
              <motion.div
                key={stat.label}
                variants={fadeInUpVariants}
                className={"flex items-center gap-3"}
              >
                <div
                  className={
                    "w-10 h-10 rounded-full bg-primary-container/30 flex items-center justify-center text-primary flex-shrink-0"
                  }
                >
                  <stat.icon size={20} />
                </div>
                <div>
                  <p className={"text-2xl font-semibold text-on-surface"}>
                    {stat.value}
                  </p>
                  <p className={"text-label-sm text-on-surface-variant"}>
                    {stat.label}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </>
  );
};
export default HomeSections;
