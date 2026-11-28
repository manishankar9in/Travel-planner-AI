"use client";

import { usePathname, useRouter } from "next/navigation";
import { useAuth as useSupabaseAuth } from "@/contexts/AuthContext";

const DASHBOARD_URL = "/dashboard";

export const useAuth = () => {
  const { isAuthenticated, isLoading, openAuthModal, user, signOut } = useSupabaseAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isCurrentPathDashboard = pathname === DASHBOARD_URL;
  const isCurrentPathHome = pathname === "/";

  const openSignInPopupOrDirect = () => {
    if (isLoading) return;
    if (!isAuthenticated) {
      openAuthModal("signin");
      return;
    }
    router.push(DASHBOARD_URL);
  };

  return {
    isCurrentPathDashboard,
    isCurrentPathHome,
    openSignInPopupOrDirect,
    isAuthenticated,
    isLoading,
    user,
    signOut,
    openAuthModal,
  };
};

export default useAuth;
