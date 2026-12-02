"use client";

import { Loading } from "@/components/shared/Loading";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Check, Copy, MailPlus } from "lucide-react";

const formSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
});

const InviteForm = ({
  planId,
  onInviteCreated,
}: {
  planId: string;
  onInviteCreated?: () => void;
}) => {
  const [sendingInvite, setSendingInvite] = useState(false);
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast({ description: "Invite link copied to clipboard!" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: "Copy failed",
        description: "Please copy the invite link manually.",
        variant: "destructive",
      });
    }
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!planId) return;

    if (user?.email && user.email.toLowerCase() === values.email.toLowerCase()) {
      toast({
        variant: "destructive",
        description: "You cannot invite yourself to join this plan.",
      });
      return;
    }

    setSendingInvite(true);
    setGeneratedLink(null);

    try {
      const res = await fetch("/api/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId,
          email: values.email.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Failed to create invitation");
      }

      setGeneratedLink(data.inviteLink || null);
      toast({
        title: data.emailSent ? "Invitation Emailed" : "Invite Link Ready",
        description: data.emailSent
          ? `Invitation email sent to ${values.email}.`
          : `Invite created for ${values.email}. Share the invite link below with your collaborator.`,
      });
      form.reset();
      onInviteCreated?.();
    } catch (error: any) {
      toast({
        title: "Invitation Error",
        description: error?.message || "Failed to send invitation",
        variant: "destructive",
      });
    } finally {
      setSendingInvite(false);
    }
  };

  return (
    <div className="pt-5 space-y-4">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col sm:flex-row sm:items-end gap-3 max-w-2xl"
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel className="text-xs uppercase tracking-wider font-semibold">
                  Collaborator Email Address
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="collaborator@example.com"
                    className="border-sand dark:border-border h-10"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button
            type="submit"
            disabled={sendingInvite}
            className="h-10 px-5 bg-forest hover:bg-forest-hover text-ivory text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 shrink-0"
          >
            {sendingInvite ? (
              <Loading className="h-4 w-4 text-ivory" />
            ) : (
              <MailPlus className="h-4 w-4 text-terracotta" />
            )}
            <span>Send Invitation</span>
          </Button>
        </form>
      </Form>

      {generatedLink && (
        <div className="max-w-2xl p-3.5 rounded-lg bg-ivory dark:bg-muted/40 border border-sand dark:border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-forest dark:text-terracotta uppercase tracking-wider">
              Direct Invite Link
            </p>
            <p className="text-xs text-muted-foreground truncate mt-0.5">{generatedLink}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleCopy(generatedLink)}
            className="shrink-0 border-sand dark:border-border gap-1.5 text-xs"
          >
            {copied ? (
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
        </div>
      )}
    </div>
  );
};

export default InviteForm;
