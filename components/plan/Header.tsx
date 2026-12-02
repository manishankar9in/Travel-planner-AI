"use client";

import { useAuth } from "@/contexts/AuthContext";
import { SignInButton } from "@/components/auth/SignInButton";
import { UserButton } from "@/components/auth/UserButton";
import { Loading } from "@/components/shared/Loading";
import PlanComboBox from "@/components/plan/PlanComboBox";
import { cn } from "@/lib/utils";
import { ThemeDropdown } from "@/components/ThemeDropdown";
import FeedbackSheet from "@/components/common/FeedbackSheet";
import Logo from "@/components/common/Logo";
import MobileMenu from "@/components/plan/MobileMenu";
import Link from "next/link";

const Header = ({ isPublic }: { isPublic: boolean }) => {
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
          <div className="flex gap-8 items-center">
            <div className="md:hidden flex items-center">
              <MobileMenu isPublic={isPublic} />
            </div>
            <Logo />
            <ul className="gap-6 text-sm hidden lg:flex items-center">
              {isAuthenticated && (
                <li className="hover:underline hover:underline-offset-4 transition-all duration-300 cursor-pointer text-foreground">
                  <Link
                    href="/dashboard"
                    className="hover:underline cursor-pointer hover:underline-offset-4 text-foreground text-sm font-medium"
                    scroll
                  >
                    Dashboard
                  </Link>
                </li>
              )}
              <li className="hover:underline hover:underline-offset-4 transition-all duration-300 cursor-pointer text-foreground">
                <Link
                  href="/community-plans"
                  className="hover:underline cursor-pointer hover:underline-offset-4 text-foreground text-sm font-medium"
                  scroll
                >
                  Community Plans
                </Link>
              </li>
            </ul>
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
                <PlanComboBox />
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
