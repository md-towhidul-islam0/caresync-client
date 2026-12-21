import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = {
  title: "Create Account | HealthHelp",
  description: "Create a HealthHelp account to book verified specialists and manage your care.",
};

export default function SignUpPage() {
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join HealthHelp to book verified specialists and manage your care."
    >
      <SignUpForm />
    </AuthLayout>
  );
}
