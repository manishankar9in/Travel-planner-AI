"use client";

import { useEffect, useState } from "react";
import { SelectItem } from "@/components/ui/select";
import { UserIcon } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface CollaboratorOption {
  userId: string;
  email?: string;
  name?: string;
}

const UserDropdown = ({
  planId,
}: {
  planId: string;
  userId: string;
}) => {
  const { user } = useAuth();
  const [collaborators, setCollaborators] = useState<CollaboratorOption[]>([]);

  useEffect(() => {
    if (!planId) return;
    fetch(`/api/invites?planId=${encodeURIComponent(planId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.accessRecords)) {
          setCollaborators(data.accessRecords);
        }
      })
      .catch(() => {});
  }, [planId]);

  if (!user) return null;

  const displayName = user.user_metadata?.full_name || user.email || "You";
  const extraCollaborators = collaborators.filter((c) => c.userId !== user.id);

  return (
    <>
      <SelectItem value={user.id} key={user.id}>
        <div className="flex gap-2 items-center">
          <UserIcon className="h-4 w-4" />
          <span>{displayName} (You)</span>
        </div>
      </SelectItem>
      {extraCollaborators.map((collab) => (
        <SelectItem value={collab.userId} key={collab.userId}>
          <div className="flex gap-2 items-center">
            <UserIcon className="h-4 w-4" />
            <span>{collab.name || collab.email || collab.userId}</span>
          </div>
        </SelectItem>
      ))}
    </>
  );
};

export default UserDropdown;
