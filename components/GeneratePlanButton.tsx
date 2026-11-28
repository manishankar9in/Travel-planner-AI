"use client";
import {Button} from "@/components/ui/button";
import useAuth from "@/hooks/useAuth";

const GeneratePlanButton = () => {
  const {openSignInPopupOrDirect, isAuthenticated} = useAuth();
  return (
    <Button
      aria-label="Start Planning"
      onClick={openSignInPopupOrDirect}
      className="px-6 py-3 h-auto bg-forest hover:bg-forest-hover text-ivory font-semibold text-xs tracking-wider uppercase rounded-md shadow-sm transition-all hover:shadow hover:-translate-y-0.5 active:translate-y-0"
    >
      {isAuthenticated ? "Go to Dashboard" : "Start Planning Journey"}
    </Button>
  );
};

export default GeneratePlanButton;
