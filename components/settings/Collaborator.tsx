"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import PendingInvites, { PendingInviteItem } from "@/components/settings/PendingInvites";
import AccessRecords, { AccessRecordItem } from "@/components/settings/AccessRecords";
import InviteForm from "@/components/settings/InviteForm";
import { Users } from "lucide-react";

const Collaborator = () => {
  const pathname = usePathname();
  const planId = pathname.split("/")[2] ?? "";

  const [isOwner, setIsOwner] = useState(true);
  const [pendingInvites, setPendingInvites] = useState<PendingInviteItem[]>([]);
  const [accessRecords, setAccessRecords] = useState<AccessRecordItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCollaborationData = useCallback(async () => {
    if (!planId) return;
    try {
      const res = await fetch(`/api/invites?planId=${encodeURIComponent(planId)}`);
      if (!res.ok) {
        setLoading(false);
        return;
      }
      const data = await res.json();
      setIsOwner(Boolean(data.isOwner));
      setPendingInvites(Array.isArray(data.pendingInvites) ? data.pendingInvites : []);
      setAccessRecords(Array.isArray(data.accessRecords) ? data.accessRecords : []);
    } catch (err) {
      console.error("Failed to fetch collaboration data:", err);
    } finally {
      setLoading(false);
    }
  }, [planId]);

  useEffect(() => {
    loadCollaborationData();
  }, [loadCollaborationData]);

  return (
    <section className="w-full space-y-6">
      <article className="bg-card shadow-sm rounded-xl p-6 border border-sand dark:border-border">
        <div className="flex items-center gap-2.5 border-b border-sand dark:border-border pb-3 mb-3">
          <Users className="w-5 h-5 text-terracotta shrink-0" />
          <h1 className="font-serif text-2xl text-forest dark:text-ivory font-normal tracking-tight">
            Collaborators
          </h1>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {isOwner
            ? "Invite friends or family to co-edit this travel plan, add places, and track shared expenses."
            : "You have shared collaborator access to this travel plan."}
        </p>

        {isOwner && (
          <InviteForm planId={planId} onInviteCreated={loadCollaborationData} />
        )}
      </article>

      {isOwner && (
        <PendingInvites
          invites={pendingInvites}
          loading={loading}
          onChanged={loadCollaborationData}
        />
      )}

      <AccessRecords
        planId={planId}
        records={accessRecords}
        isOwner={isOwner}
        loading={loading}
        onChanged={loadCollaborationData}
      />
    </section>
  );
};

export default Collaborator;
