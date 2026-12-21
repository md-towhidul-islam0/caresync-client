import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Sign In | HealthHelp",
  description: "Sign in to your HealthHelp account to manage appointments and consultations.",
};

export default function SignInPage() {
  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to manage appointments, prescriptions and your care team."
    >
      <SignInForm />
    </AuthLayout>
  );
}
