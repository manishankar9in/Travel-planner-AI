"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { MapPinIcon, LogOut, User } from "lucide-react";
import { ThemeDropdown } from "@/components/ThemeDropdown";
import FeedbackSheet from "@/components/common/FeedbackSheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { usePathname } from "next/navigation";
import MobileMenu from "@/components/MobileMenu";
import { navlinks } from "@/lib/constants";
import SignInModal from "@/components/shared/SignInModal";

const Header = () => {
  const { user, signOut, isLoading } = useAuth();
  const pathname = usePathname();
  const isCurrentPathHome = pathname === "/";
  const isCurrentPathDashboard = pathname === "/dashboard";
  const isAuthenticated = !!user;

  const userInitials = user?.email?.slice(0, 2).toUpperCase() ?? "ME";

  return (
    <header className="w-full border-b bottom-2 border-border/40 z-50 sticky top-0 bg-background backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <nav className="lg:px-20 px-5 py-3 mx-auto">
        <div className="flex justify-evenly w-full">
          {/* Logo */}
          <div className="hidden md:flex gap-10 items-center justify-start flex-1">
            <Link href={isAuthenticated ? "/dashboard" : "/"}>
              <div className="flex gap-1 justify-center items-center">
                <MapPinIcon className="h-10 w-10 text-blue-500" />
                <div className="flex flex-col leading-5 font-bold text-xl">
                  <span>Travel</span>
                  <span>
                    Planner
                    <span className="text-blue-500 ml-0.5">AI</span>
                  </span>
                </div>
              </div>
            </Link>
          </div>

          {/* Nav Links */}
          <div className="hidden md:flex items-center flex-1 justify-center">
            <ul className="flex gap-8 items-center text-sm">
              {isCurrentPathHome && (
                <>
                  {navlinks.map((link) => (
                    <li key={link.id} className="hover:underline cursor-pointer">
                      <Link href={`/#${link.id}`}>{link.text}</Link>
                    </li>
                  ))}
                  {isAuthenticated && (
                    <li className="hover:underline cursor-pointer">
                      <Link href="/dashboard">Dashboard</Link>
                    </li>
                  )}
                </>
              )}
            </ul>
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden flex gap-6 flex-1">
            <MobileMenu
              isCurrentPathHome={isCurrentPathHome}
              isCurrentPathDashboard={isCurrentPathDashboard}
              isAuthenticated={isAuthenticated}
            />
          </div>

          {/* Auth Section */}
          <div className="flex gap-4 justify-end items-center flex-1">
            {isLoading ? (
              <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
            ) : !isAuthenticated ? (
              <>
                <ThemeDropdown />
                <SignInModal />
              </>
            ) : (
              <div className="flex justify-center items-center gap-2">
                {!isCurrentPathDashboard && !isCurrentPathHome && (
                  <FeedbackSheet />
                )}
                <ThemeDropdown />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full p-0">
                      <div className="h-8 w-8 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center font-bold">
                        {userInitials}
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem className="text-sm text-muted-foreground">
                      <User className="mr-2 h-4 w-4" />
                      {user?.email}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={signOut} className="text-red-500">
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
