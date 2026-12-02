"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Check, Clock, Copy, Trash2 } from "lucide-react";

export interface PendingInviteItem {
  _id: string;
  email: string;
  token: string;
  inviteLink: string;
  createdAt: string;
}

const PendingInvites = ({
  invites,
  loading,
  onChanged,
}: {
  invites: PendingInviteItem[];
  loading: boolean;
  onChanged: () => void;
}) => {
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { toast } = useToast();

  const handleCopy = async (id: string, link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(id);
      toast({ description: "Invite link copied!" });
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast({
        title: "Copy failed",
        description: "Could not copy link to clipboard.",
        variant: "destructive",
      });
    }
  };

  const handleRevoke = async (inviteId: string) => {
    setRevokingId(inviteId);
    try {
      const res = await fetch(`/api/invites?inviteId=${encodeURIComponent(inviteId)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to revoke invite");
      toast({ description: "Pending invitation revoked." });
      onChanged();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Could not revoke invite",
        variant: "destructive",
      });
    } finally {
      setRevokingId(null);
    }
  };

  return (
    <article className="bg-card shadow-sm rounded-xl p-6 border border-sand dark:border-border">
      <div className="flex items-center justify-between border-b border-sand dark:border-border pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-terracotta" />
          <h2 className="font-serif text-xl text-forest dark:text-ivory font-normal">
            Pending Invitations
          </h2>
        </div>
        <span className="text-xs font-semibold text-muted-foreground">
          {invites.length} pending
        </span>
      </div>

      {loading ? (
        <div className="h-14 rounded-lg bg-muted/50 animate-pulse" />
      ) : invites.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No pending invitations right now.
        </p>
      ) : (
        <ul className="divide-y divide-sand dark:divide-border">
          {invites.map((invite) => (
            <li
              key={invite._id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {invite.email}
                </p>
                <p className="text-xs text-muted-foreground">
                  Invited {new Date(invite.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy(invite._id, invite.inviteLink)}
                  className="text-xs gap-1.5 border-sand dark:border-border"
                >
                  {copiedId === invite._id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-forest dark:text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Link
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={revokingId === invite._id}
                  onClick={() => handleRevoke(invite._id)}
                  className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Revoke
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
};

export default PendingInvites;
