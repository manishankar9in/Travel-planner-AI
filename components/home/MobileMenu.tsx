"use client";

import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";
import { AiOutlineClose, AiOutlineMenu } from "react-icons/ai";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useParams } from "next/navigation";
import MenuItems from "@/components/home/MenuItems";

const MobileMenu = () => {
  const [open, setOpen] = useState(false);
  const asideRef = useRef<HTMLDivElement>(null);
  const { planId } = useParams<{ planId: string }>();

  const handleClickOutside = (event: MouseEvent) => {
    if (asideRef.current && !asideRef.current.contains(event.target as Node)) {
      setOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <>
      <Button
        aria-label="Open navigation menu"
        onClick={() => setOpen(!open)}
        variant="ghost"
        className="p-2 text-forest dark:text-ivory hover:bg-sand/40"
      >
        <AiOutlineMenu className="h-6 w-6" />
      </Button>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-charcoal/40 backdrop-blur-sm transition-opacity"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        ref={asideRef}
        className={cn(
          "fixed top-0 left-0 z-50 bg-background w-[75%] sm:w-[320px] border-r border-sand dark:border-border h-full transition-transform duration-300 ease-in-out",
          open ? "translate-x-0" : "-translate-x-full",
          "flex flex-col min-h-screen p-5 shadow-2xl"
        )}
      >
        <div className="flex justify-between items-center pb-4 border-b border-sand dark:border-border">
          <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-forest text-ivory flex items-center justify-center">
              <span className="font-serif font-bold text-sm text-terracotta">TP</span>
            </div>
            <div className="flex flex-col leading-none font-serif text-lg text-forest dark:text-ivory">
              <span>Travel Planner</span>
            </div>
          </Link>
          <Button
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground"
          >
            <AiOutlineClose className="h-5 w-5" />
          </Button>
        </div>

        <nav className="flex-1 py-6">
          <ul
            className="w-full flex flex-col gap-5 text-base font-medium text-charcoal dark:text-ivory"
            onClick={() => setOpen(false)}
          >
            <MenuItems />
            <li className="pt-4 border-t border-sand dark:border-border">
              <Link
                href="/community-plans"
                className="text-sm font-medium hover:text-terracotta transition-colors"
              >
                Explore Community Plans
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard"
                className="inline-block w-full text-center py-2.5 px-4 text-xs uppercase tracking-wider font-semibold text-ivory bg-forest hover:bg-forest-hover rounded-md transition-all shadow-sm"
              >
                Go to Dashboard
              </Link>
            </li>
          </ul>
        </nav>

        <div className="pt-4 border-t border-sand dark:border-border text-xs text-muted-foreground font-serif">
          Curated itineraries & boutique travel intelligence.
        </div>
      </aside>
    </>
  );
};

export default MobileMenu;
