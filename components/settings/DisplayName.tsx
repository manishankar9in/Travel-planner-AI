"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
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
import { useToast } from "@/components/ui/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { User } from "lucide-react";

const formSchema = z.object({
  firstName: z.string().min(1, { message: "First Name is mandatory!" }),
  lastName: z.optional(z.string()),
});

const DisplayName = () => {
  const [isSending, setIsSending] = useState(false);
  const { toast } = useToast();
  const { user, supabase } = useAuth();

  const userMeta = user?.user_metadata || {};

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: userMeta.first_name ?? "",
      lastName: userMeta.last_name ?? "",
    },
  });

  useEffect(() => {
    if (user?.user_metadata) {
      form.reset({
        firstName: user.user_metadata.first_name ?? "",
        lastName: user.user_metadata.last_name ?? "",
      });
    }
  }, [user, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSending(true);
    const { firstName, lastName } = values;

    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          first_name: firstName,
          last_name: lastName ?? "",
          full_name: `${firstName} ${lastName ?? ""}`.trim(),
        },
      });

      if (error) throw error;

      toast({
        description: "Display Name has been updated successfully!",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        variant: "destructive",
        description: error?.message || "Failed to update display name",
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <article className="bg-card shadow-sm rounded-xl p-6 border border-sand dark:border-border">
      <div className="flex items-center gap-2 border-b border-sand dark:border-border pb-3 mb-3">
        <User className="w-4 h-4 text-terracotta shrink-0" />
        <h2 className="font-serif text-xl text-forest dark:text-ivory font-normal">
          Display Name
        </h2>
      </div>

      <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
        Update how your name appears to collaborators and in expense records.
      </p>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-w-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs uppercase tracking-wider font-semibold">
                    First Name
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="John" className="border-sand dark:border-border h-10" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs uppercase tracking-wider font-semibold">
                    Last Name
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Doe" className="border-sand dark:border-border h-10" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <Button
            type="submit"
            disabled={isSending}
            className="h-10 px-6 bg-forest hover:bg-forest-hover text-ivory text-xs uppercase tracking-wider font-semibold flex items-center gap-2"
          >
            {isSending && <Loading className="h-4 w-4 text-ivory" />}
            Save Changes
          </Button>
        </form>
      </Form>
    </article>
  );
};

export default DisplayName;
