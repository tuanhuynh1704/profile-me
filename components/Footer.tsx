import Image from "next/image";
import { site } from "@/lib/data";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <a href="#top" className="logo" aria-label={`${site.brandName} - Lên đầu trang`}>
          <Image
            src="/logo.webp"
            alt=""
            width={38}
            height={38}
            className="monogram"
            unoptimized
          />
          <span className="logo-name">{site.brandName}</span>
        </a>
        <p>
          © {year} {site.brandName}. Bảo lưu mọi quyền.
        </p>
        <a href="#top" className="back-top">
          Lên đầu trang
        </a>
      </div>
    </footer>
  );
}
