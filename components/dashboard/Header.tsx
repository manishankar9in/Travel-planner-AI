"use client";

import { useAuth } from "@/contexts/AuthContext";
import { SignInButton } from "@/components/auth/SignInButton";
import { UserButton } from "@/components/auth/UserButton";
import { Loading } from "@/components/shared/Loading";
import { cn } from "@/lib/utils";
import { ThemeDropdown } from "@/components/ThemeDropdown";
import FeedbackSheet from "@/components/common/FeedbackSheet";
import Logo from "@/components/common/Logo";
import MobileMenu from "@/components/dashboard/MobileMenu";
import Link from "next/link";

const Header = () => {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <header
      className={cn(
        "w-full border-b border-sand dark:border-border/60 z-50 sticky top-0",
        "bg-background/95 backdrop-blur-sm supports-[backdrop-filter]:bg-background/85"
      )}
    >
      <nav className="max-w-7xl px-5 sm:px-8 py-3.5 mx-auto">
        <div className="flex justify-between items-center gap-4 w-full">
          <div className="flex items-center gap-4">
            <div className="md:hidden flex items-center">
              <MobileMenu />
            </div>
            <Logo />
          </div>
          <div className="flex gap-3 justify-end items-center">
            {isLoading ? (
              <Loading />
            ) : !isAuthenticated ? (
              <>
                <ThemeDropdown />
                <SignInButton />
              </>
            ) : (
              <div className="flex justify-center items-center gap-2">
                <Link
                  href="/community-plans"
                  className="whitespace-nowrap hidden md:block hover:underline cursor-pointer hover:underline-offset-4 text-foreground text-sm"
                  scroll
                >
                  Community Plans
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
