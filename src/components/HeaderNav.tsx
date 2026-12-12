"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
import MobileMenu from "./MobileMenu";

export default function HeaderNav() {
  // null = abhi browser check chal raha hai
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    let active = true;

    // Sirf link dikhane ke liye. Asli security middleware aur RLS se hoti hai.
    supabase.auth.getSession().then(({ data }) => {
      if (active) setIsLoggedIn(!!data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (active) setIsLoggedIn(!!session);
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const known = isLoggedIn !== null;

  return (
    <>
      <nav className="hidden items-center gap-5 text-sm font-medium text-slate-600 sm:flex">
        <Link href="/" className="hover:text-brand-700">
          Home
        </Link>
        <Link href="/branches" className="hover:text-brand-700">
          Branches
        </Link>
        <Link href="/search" prefetch={false} className="hover:text-brand-700">
          Search
        </Link>
        {!known ? (
          <span aria-hidden="true" className="btn-secondary invisible py-1.5">
            Dashboard
          </span>
        ) : isLoggedIn ? (
          <Link
            href="/dashboard"
            prefetch={false}
            className="btn-secondary py-1.5"
          >
            Dashboard
          </Link>
        ) : (
          <Link
            href="/login"
            prefetch={false}
            className="btn-secondary py-1.5"
          >
            Login
          </Link>
        )}
      </nav>

      <div className="flex items-center gap-3 sm:hidden">
        <Link
          href="/search"
          prefetch={false}
          aria-label="Search"
          className="text-lg text-slate-600"
        >
          🔍
        </Link>
        {known ? (
          <Link
            href={isLoggedIn ? "/dashboard" : "/login"}
            prefetch={false}
            aria-label={isLoggedIn ? "Dashboard" : "Login"}
            className="text-lg text-slate-600"
          >
            👤
          </Link>
        ) : (
          <span aria-hidden="true" className="invisible text-lg">
            👤
          </span>
        )}
        <MobileMenu isLoggedIn={!!isLoggedIn} />
      </div>
    </>
  );
}