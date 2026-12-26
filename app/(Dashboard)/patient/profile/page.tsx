"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Mail, Phone, Save, User } from "lucide-react";
import { authClient, useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToastViewport, useToast } from "@/components/ui/toast";

export default function PatientProfileSettingsPage() {
  const { data: session, isPending } = useSession();
  const { toasts, toast, dismiss } = useToast();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (session?.user) {
      setName(session.user.name || "");
      const userWithPhone = session.user as typeof session.user & {
        phone?: string;
      };
      setPhone(userWithPhone.phone || "");
    }
  }, [session?.user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast({
        title: "Name required",
        description: "Please enter your full name.",
        variant: "info",
      });
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await authClient.updateUser({
        name: name.trim(),
        ...(phone.trim() ? { phone: phone.trim() } : {}),
      } as Parameters<typeof authClient.updateUser>[0]);

      if (error) {
        toast({
          title: "Update failed",
          description: error.message || "Could not update profile.",
          variant: "info",
        });
        return;
      }

      toast({
        title: "Profile updated",
        description: "Your profile settings have been saved.",
        variant: "success",
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to save profile settings.",
        variant: "info",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="size-7 animate-spin text-teal-600 dark:text-teal-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Profile Settings</h2>
        <p className="text-sm text-muted-foreground">
          Manage your personal details and contact information.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-xs"
      >
        <div className="space-y-2">
          <label
            htmlFor="profile-name"
            className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
          >
            <User className="size-3.5 text-teal-600 dark:text-teal-400" />
            Full Name
          </label>
          <Input
            id="profile-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="profile-email"
            className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
          >
            <Mail className="size-3.5 text-teal-600 dark:text-teal-400" />
            Email Address
          </label>
          <Input
            id="profile-email"
            value={session?.user?.email || ""}
            disabled
            className="bg-muted/50"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="profile-phone"
            className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
          >
            <Phone className="size-3.5 text-teal-600 dark:text-teal-400" />
            Phone Number
          </label>
          <Input
            id="profile-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+880 1712-345678"
          />
        </div>

        <div className="flex justify-end border-t border-border pt-4">
          <Button
            type="submit"
            disabled={isSaving}
            className="bg-teal-600 text-white hover:bg-teal-700"
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 size-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </form>

      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
