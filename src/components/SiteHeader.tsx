import Image from "next/image";
import Link from "next/link";
import HeaderNav from "./HeaderNav";

// Ye component ab login check nahi karta, isliye page cache ho sakta hai.
// Login/Dashboard ka decision HeaderNav (browser me) leta hai.
export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur pt-[env(safe-area-inset-top,0px)]">
      <div className="relative mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link
          href="/"
          aria-label="DGStudy home"
          className="flex items-center gap-2"
        >
          <Image
            src="/icon.png"
            alt="DGStudy logo"
            width={44}
            height={44}
            priority
            className="h-10 w-10 object-contain"
          />
          <span className="font-bold text-brand-800">DGStudy</span>
        </Link>

        <HeaderNav />
      </div>
    </header>
  );
}