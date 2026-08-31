"use client";
import { IoIosArrowBack, IoIosInformationCircleOutline } from "react-icons/io";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import background from "../../../../public/img/background.jpg";
import { LoginForm } from "@/app/auth/components/login-form";
import { SignupForm } from "@/app/auth/components/signup-form";
import { useRouter, useSearchParams } from "next/navigation";

import { navigateTo } from "@/lib/utils/navigate.utils";
import { cn } from "@/lib/utils";
import {
  fadeInUpVariants,
  staggerContainerVariants,
} from "@/configs/animation/variants.amin";

const AuthContent = () => {
  const searchParams = useSearchParams();

  const mode = searchParams.get("mode") || "login";
  const callBack = searchParams.get("callbackUrl") || "/";
  const isLogin = mode === "login";

  const router = useRouter();

  return (
    <div
      className={
        "relative min-h-full w-full flex flex-col bg-surface-container-low text-on-surface"
      }
    >
      {/* TopAppBar for contextual back action */}
      <header
        className={
          "w-full top-0 left-0 absolute bg-transparent flex justify-between items-center px-container-padding-mobile md:px-container-padding-desktop py-4 z-50"
        }
      >
        <button
          type={"button"}
          className={
            "flex items-center gap-2 px-4 py-2 rounded-full border border-outline-variant bg-surface hover:bg-surface-container-high transition-colors shadow-[0_4px_20px_-2px_rgba(21,66,18,0.04)]"
          }
          onClick={() =>
            navigateTo({
              router: router,
              url: "/",
            })
          }
        >
          <IoIosArrowBack size={20} className={"text-on-surface-variant"} />
          <span className={"text-label-md text-on-surface-variant"}>
            Quay lại
          </span>
        </button>
        <button
          type={"button"}
          className={
            "w-10 h-10 rounded-full border border-outline-variant bg-surface flex items-center justify-center hover:bg-surface-container-high transition-colors shadow-[0_4px_20px_-2px_rgba(21,66,18,0.04)]"
          }
          aria-label={"Thông tin"}
        >
          <IoIosInformationCircleOutline
            size={20}
            className={"text-on-surface-variant"}
          />
        </button>
      </header>

      <main
        className={
          "w-full flex-1 flex items-center justify-center p-4 pt-20 pb-4 md:pt-16 md:pb-16 relative z-10"
        }
      >
        <motion.div
          className={cn(
            "w-full max-w-4xl flex flex-col rounded-2xl overflow-hidden shadow-[0_4px_20px_-2px_rgba(21,66,18,0.04)] border",
            isLogin ? "border-primary/30" : "border-secondary/30",
          )}
          variants={staggerContainerVariants}
          initial={"offscreen"}
          whileInView={"onscreen"}
          viewport={{ once: true, amount: 0.2 }}
        >
          <motion.div
            className={cn(
              "w-full flex flex-col md:flex-row",
              isLogin ? "md:flex-row-reverse" : "md:flex-row",
            )}
            variants={fadeInUpVariants}
          >
            {/* Greeting panel - swaps side on login/register toggle */}
            <motion.div
              layout
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className={cn(
                "flex w-full md:w-[45%] relative overflow-hidden flex-col items-center justify-center md:p-10 text-center",
                isLogin
                  ? "bg-primary text-on-primary"
                  : "bg-secondary text-on-secondary",
                isLogin
                  ? "md:rounded-l-none md:rounded-r-2xl"
                  : "md:rounded-r-none md:rounded-l-2xl",
              )}
            >
              {/* desktop background image (hidden on mobile) */}
              <div className={"absolute inset-0 hidden md:block"}>
                <Image
                  src={background}
                  alt={"Nền gia phả"}
                  fill
                  sizes={"45vw"}
                  priority
                  className={"object-cover object-center"}
                />
                <div
                  className={cn(
                    "absolute inset-0",
                    isLogin
                      ? "bg-linear-to-t from-primary via-primary/40 to-transparent"
                      : "bg-linear-to-t from-secondary via-secondary/40 to-transparent",
                  )}
                />
              </div>
            </motion.div>

            {/* Form panel */}
            <motion.div
              layout
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className={
                "w-full md:w-[55%] bg-surface p-6 md:p-12 flex flex-col justify-center"
              }
            >
              <AnimatePresence mode={"wait"}>
                <motion.div
                  key={isLogin ? "login" : "register"}
                  variants={fadeInUpVariants}
                  initial={"offscreen"}
                  animate={"onscreen"}
                  exit={"offscreen"}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                >
                  {isLogin ? (
                    <LoginForm callback={callBack} className={"h-150"} />
                  ) : (
                    <SignupForm callback={callBack} className={"h-150"} />
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
};
export default AuthContent;
