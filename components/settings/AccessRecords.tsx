"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { ShieldCheck, UserMinus } from "lucide-react";

export interface AccessRecordItem {
  userId: string;
  email?: string;
  name?: string;
  joinedAt?: string;
}

const AccessRecords = ({
  planId,
  records,
  isOwner,
  loading,
  onChanged,
}: {
  planId: string;
  records: AccessRecordItem[];
  isOwner: boolean;
  loading: boolean;
  onChanged: () => void;
}) => {
  const [removingId, setRemovingId] = useState<string | null>(null);
  const { toast } = useToast();

  const handleRemove = async (userId: string) => {
    setRemovingId(userId);
    try {
      const res = await fetch(
        `/api/invites?planId=${encodeURIComponent(planId)}&userId=${encodeURIComponent(userId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Failed to remove collaborator");
      toast({ description: "Collaborator access removed." });
      onChanged();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Could not remove access",
        variant: "destructive",
      });
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <article className="bg-card shadow-sm rounded-xl p-6 border border-sand dark:border-border">
      <div className="flex items-center justify-between border-b border-sand dark:border-border pb-3 mb-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-forest dark:text-terracotta" />
          <h2 className="font-serif text-xl text-forest dark:text-ivory font-normal">
            People With Access
          </h2>
        </div>
        <span className="text-xs font-semibold text-muted-foreground">
          {records.length} {records.length === 1 ? "collaborator" : "collaborators"}
        </span>
      </div>

      {loading ? (
        <div className="h-14 rounded-lg bg-muted/50 animate-pulse" />
      ) : records.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No collaborators have joined this plan yet.
        </p>
      ) : (
        <ul className="divide-y divide-sand dark:divide-border">
          {records.map((record) => {
            const label = record.name || record.email || record.userId;
            const initial = label.charAt(0).toUpperCase();
            return (
              <li
                key={record.userId}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-forest text-ivory flex items-center justify-center text-xs font-bold shrink-0">
                    {initial}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{label}</p>
                    {record.email && record.name && (
                      <p className="text-xs text-muted-foreground truncate">{record.email}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-sand/60 dark:bg-muted text-forest dark:text-terracotta">
                    Editor
                  </span>
                  {isOwner && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={removingId === record.userId}
                      onClick={() => handleRemove(record.userId)}
                      className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 gap-1"
                    >
                      <UserMinus className="w-3.5 h-3.5" />
                      Remove
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
};

export default AccessRecords;
