"use client";

import { useAuth } from "@/contexts/AuthContext";
import { SignInButton } from "@/components/auth/SignInButton";
import { UserButton } from "@/components/auth/UserButton";
import { Loading } from "@/components/shared/Loading";
import { cn } from "@/lib/utils";
import { ThemeDropdown } from "@/components/ThemeDropdown";
import FeedbackSheet from "@/components/common/FeedbackSheet";
import Logo from "@/components/common/Logo";
import MenuItems from "@/components/home/MenuItems";
import MobileMenu from "@/components/home/MobileMenu";
import Link from "next/link";

const Header = () => {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <header
      className={cn(
        "w-full border-b border-sand dark:border-border/60 z-50 sticky top-0",
        "bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/80"
      )}
    >
      <nav className="max-w-7xl px-5 sm:px-8 py-3.5 mx-auto">
        <div className="flex justify-between items-center w-full">
          <Logo />
          <div className="hidden md:flex items-center justify-center flex-1">
            <ul className="flex gap-8 items-center text-sm font-medium text-charcoal/80 dark:text-ivory/80">
              <MenuItems />
            </ul>
          </div>
          <div className="md:hidden flex gap-4 items-center">
            <MobileMenu />
          </div>
          <div className="flex gap-3 justify-end items-center flex-1">
            {isLoading ? (
              <Loading />
            ) : !isAuthenticated ? (
              <>
                <ThemeDropdown />
                <SignInButton />
              </>
            ) : (
              <div className="flex justify-center items-center gap-3">
                <Link
                  href="/dashboard"
                  className="px-4 py-2 text-xs uppercase tracking-wider font-semibold text-ivory bg-forest hover:bg-forest-hover rounded-md transition-all shadow-sm"
                >
                  Dashboard
                </Link>
                <FeedbackSheet />
                <ThemeDropdown />
                <UserButton afterSignOutUrl="/" />
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
