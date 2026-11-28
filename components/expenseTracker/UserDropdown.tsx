"use client";

import { SelectItem } from "@/components/ui/select";
import { UserIcon } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const UserDropdown = ({
  planId,
  userId,
}: {
  planId: string;
  userId: string;
}) => {
  const { user } = useAuth();
  if (!user) return null;

  const displayName = user.user_metadata?.full_name || user.email || "You";

  return (
    <SelectItem value={user.id} key={user.id}>
      <div className="flex gap-2 items-center">
        <UserIcon className="h-4 w-4" />
        <span>{displayName} (You)</span>
      </div>
    </SelectItem>
  );
};

export default UserDropdown;
