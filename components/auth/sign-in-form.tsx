"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { Field } from "@/components/auth/field";
import { GoogleButton } from "@/components/auth/google-button";
import { useOAuthErrorToast } from "@/components/auth/use-oauth-error";
import { ToastViewport, useToast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import { emailPattern } from "@/lib/validation";

type SignInValues = {
  email: string;
  password: string;
  remember: boolean;
};

type SignInErrors = Partial<Record<"email" | "password", string>>;

const initialValues: SignInValues = { email: "", password: "", remember: false };

export function SignInForm() {
  const { toasts, toast, dismiss } = useToast();
  const router = useRouter();
  const [values, setValues] = useState<SignInValues>(initialValues);
  const [errors, setErrors] = useState<SignInErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useOAuthErrorToast(toast, "Google sign-in failed");

  function update<K extends keyof SignInValues>(key: K, value: SignInValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    if (key !== "remember") {
      setErrors((current) => ({ ...current, [key]: undefined }));
    }
  }

  function validate(): SignInErrors {
    const next: SignInErrors = {};

    if (!values.email.trim()) {
      next.email = "Email address is required.";
    } else if (!emailPattern.test(values.email.trim())) {
      next.email = "Enter a valid email address.";
    }

    if (!values.password) {
      next.password = "Password is required.";
    }

    return next;
  }

  async function handleSignInSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast({ title: "Please check the highlighted fields.", variant: "info" });
      return;
    }

    setSubmitting(true);

    try {
      const { error } = await authClient.signIn.email({
        email: values.email.trim(),
        password: values.password,
        rememberMe: values.remember,
      });

      if (error) {
        toast({
          title: "Could not sign in",
          description: error.message ?? "Please check your email and password and try again.",
          variant: "info",
        });
        return;
      }

      toast({ title: "Signed in", description: "Welcome back to HealthHelp!" });
      router.push("/");
      router.refresh();
    } catch {
      toast({
        title: "Something went wrong",
        description: "Please check your connection and try again.",
        variant: "info",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function handleForgotPassword() {
    toast({
      title: "Password reset is coming soon",
      description: "The forgot-password flow will be connected with Better Auth.",
      variant: "info",
    });
  }

  async function handleGoogleSignIn() {
    setGoogleLoading(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
        errorCallbackURL: "/sign-in",
      });

      if (error) {
        setGoogleLoading(false);
        toast({
          title: "Google sign-in unavailable",
          description: error.message ?? "Google sign-in is not configured yet.",
          variant: "info",
        });
      }
    } catch {
      setGoogleLoading(false);
      toast({
        title: "Something went wrong",
        description: "Please check your connection and try again.",
        variant: "info",
      });
    }
  }

  return (
    <form noValidate onSubmit={handleSignInSubmit} className="space-y-5">
      <Field
        id="email"
        label="Email address"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        value={values.email}
        onChange={(event) => update("email", event.target.value)}
        error={errors.email}
      />

      <Field
        id="password"
        label="Password"
        type="password"
        placeholder="Enter your password"
        autoComplete="current-password"
        value={values.password}
        onChange={(event) => update("password", event.target.value)}
        error={errors.password}
        action={
          <button
            type="button"
            onClick={handleForgotPassword}
            className="text-xs font-medium text-blue-600 transition-colors hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300"
          >
            Forgot password?
          </button>
        }
      />

      <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-slate-600 select-none dark:text-slate-300">
        <input
          type="checkbox"
          checked={values.remember}
          onChange={(event) => update("remember", event.target.checked)}
          className="size-4 rounded border-slate-300 accent-blue-600 dark:border-slate-600 dark:accent-blue-500"
        />
        Remember me
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:bg-blue-700 hover:shadow-md disabled:pointer-events-none disabled:opacity-70 dark:bg-blue-500 dark:shadow-blue-500/20 dark:hover:bg-blue-600"
      >
        {submitting && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
        {submitting ? "Signing in..." : "Sign In"}
      </button>

      <div className="flex items-center gap-3 text-xs text-slate-400 dark:text-slate-500">
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        or
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>

      <GoogleButton
        label="Continue with Google"
        loadingLabel="Redirecting to Google..."
        loading={googleLoading}
        onClick={handleGoogleSignIn}
      />

      <p className="text-center text-sm text-slate-500 dark:text-slate-400">
        New to HealthHelp?{" "}
        <Link
          href="/sign-up"
          className="font-semibold text-blue-600 transition-colors hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300"
        >
          Create an account
        </Link>
      </p>

      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </form>
  );
}
