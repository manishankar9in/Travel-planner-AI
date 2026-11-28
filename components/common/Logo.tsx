"use client";

import { useAuth } from "@/contexts/AuthContext";
import { MapPinIcon } from "lucide-react";
import Link from "next/link";

export default function Logo() {
  const { user } = useAuth();

  return (
    <div className="hidden md:flex gap-10 items-center justify-start flex-1">
      <Link href={user ? "/dashboard" : "/"} className="group transition-opacity hover:opacity-90">
        <div className="flex gap-2.5 justify-center items-center">
          <div className="h-9 w-9 rounded-md bg-forest text-ivory flex items-center justify-center shadow-sm">
            <MapPinIcon className="h-5 w-5 text-terracotta" />
          </div>
          <div className="flex flex-col leading-none font-serif text-xl tracking-tight text-forest dark:text-ivory">
            <span>Travel Planner</span>
            <span className="font-sans text-[10px] tracking-widest uppercase font-semibold text-terracotta">
              Boutique AI Edition
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}
