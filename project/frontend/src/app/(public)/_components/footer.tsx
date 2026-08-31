import Image from "next/image";
import Link from "next/link";
import logo from "../../../../public/img/family-tree-logo.webp";

const footerLinks = [
  { label: "Về chúng tôi", href: "#" },
  { label: "Điều khoản", href: "#" },
  { label: "Bảo mật", href: "#" },
  { label: "Liên hệ", href: "mailto:caonhathao2372004@gmail.com" },
];

const Footer = () => {
  return (
    <footer
      className={
        "bg-surface-container-highest dark:bg-surface-container-low border-t border-outline-variant"
      }
    >
      <div
        className={
          "w-full py-12 px-container-padding-mobile md:px-container-padding-desktop max-w-[1440px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6"
        }
      >
        <div className={"flex flex-col items-center md:items-start gap-2"}>
          <div className={"flex items-center gap-2"}>
            <div
              className={
                "relative h-10 w-10 overflow-hidden rounded-full border border-outline-variant/50"
              }
            >
              <Image
                src={logo}
                fill
                sizes={"40px"}
                alt={"logo"}
                className={"object-cover object-center"}
              />
            </div>
            <span className={"text-headline-md font-bold text-primary"}>
              MY FAMILY
            </span>
          </div>
          <p
            className={
              "text-label-sm text-on-surface-variant text-center md:text-left"
            }
          >
            © 2024 MY FAMILY. <br />
            Kết nối yêu thương qua các thế hệ.
          </p>
        </div>

        <nav className={"flex gap-6"} aria-label={"footer"}>
          {footerLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={
                "text-label-sm text-on-surface-variant hover:text-primary hover:underline"
              }
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
};
export default Footer;
