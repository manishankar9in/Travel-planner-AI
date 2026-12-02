"use client";

import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, LayoutDashboard, KeyRound } from "lucide-react";
import Link from "next/link";

interface UserButtonProps {
  afterSignOutUrl?: string;
}

export function UserButton({ afterSignOutUrl = "/" }: UserButtonProps) {
  const { user, signOut } = useAuth();

  if (!user) return null;

  const email = user.email ?? "Traveler";
  const initials = email.charAt(0).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="w-8 h-8 rounded-full bg-forest hover:bg-forest-hover text-ivory font-bold flex items-center justify-center text-xs shadow-sm transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-forest focus:ring-offset-2 shrink-0"
          title={email}
          aria-label="User profile menu"
        >
          {initials}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-60 p-2 bg-background border border-sand dark:border-border shadow-lg rounded-md"
      >
        <DropdownMenuLabel className="font-normal px-2 py-1.5">
          <div className="flex flex-col space-y-0.5">
            <p className="text-xs font-semibold leading-none truncate text-foreground">
              {email}
            </p>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
              Traveler Account
            </p>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator className="bg-sand/60 dark:bg-border" />

        <DropdownMenuItem asChild className="cursor-pointer text-xs uppercase tracking-wider font-medium">
          <Link href="/dashboard" className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-sand/30">
            <LayoutDashboard className="w-3.5 h-3.5 text-muted-foreground" />
            <span>My Travel Diary</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild className="cursor-pointer text-xs uppercase tracking-wider font-medium">
          <Link href="/auth/reset-password" className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-sand/30">
            <KeyRound className="w-3.5 h-3.5 text-terracotta" />
            <span>Reset Password</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-sand/60 dark:bg-border" />

        <DropdownMenuItem
          className="cursor-pointer text-xs uppercase tracking-wider font-medium text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950/40 flex items-center gap-2 px-2 py-1.5 rounded"
          onClick={() => signOut()}
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default UserButton;
