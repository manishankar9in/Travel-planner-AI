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
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-5 max-w-xl">
        <div className="flex gap-4">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>First Name</FormLabel>
                <FormControl>
                  <Input placeholder="John" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Last Name</FormLabel>
                <FormControl>
                  <Input placeholder="Doe" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Button
          type="submit"
          disabled={isSending}
          className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
        >
          {isSending && <Loading className="h-4 w-4 text-white" />}
          Save Changes
        </Button>
      </form>
    </Form>
  );
};

export default DisplayName;
