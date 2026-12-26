"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleCheck, LoaderCircle, ShieldCheck, Stethoscope, UserRound } from "lucide-react";
import { Field } from "@/components/auth/field";
import { GoogleButton } from "@/components/auth/google-button";
import { ImageUpload } from "@/components/auth/image-upload";
import { uploadImageToImgbb } from "@/lib/upload";
import { useOAuthErrorToast } from "@/components/auth/use-oauth-error";
import { ToastViewport, useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { emailPattern, getPasswordError, phonePattern } from "@/lib/validation";
import { authClient } from "@/lib/auth-client";

type Role = "" | "patient" | "doctor";

type SignUpValues = {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
};

type SignUpErrors = Partial<Record<keyof SignUpValues | "avatar" | "role", string>>;

const initialValues: SignUpValues = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

const roles = [
  {
    value: "patient",
    label: "Patient",
    description: "Book consultations and manage your care.",
    icon: UserRound,
  },
  {
    value: "doctor",
    label: "Doctor / Operator",
    description: "Offer consultations and manage your practice.",
    icon: Stethoscope,
  },
] as const;

export function SignUpForm() {
  const { toasts, toast, dismiss } = useToast();
  const router = useRouter();
  const [values, setValues] = useState<SignUpValues>(initialValues);
  const [role, setRole] = useState<Role>("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useOAuthErrorToast(toast, "Google sign-up failed");

  // Release the local preview URL when it is replaced or the form unmounts.
  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  function update<K extends keyof SignUpValues>(key: K, value: SignUpValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function handleImageUpload(file: File | null) {
    setErrors((current) => ({ ...current, avatar: undefined }));

    if (!file) {
      setAvatarFile(null);
      setAvatarPreview(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      setErrors((current) => ({ ...current, avatar: "Please choose an image file." }));
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrors((current) => ({ ...current, avatar: "Image must be 2 MB or smaller." }));
      return;
    }

    // TODO(ImgBB): upload `file` to ImgBB and store the returned URL in the form state.
    // For now a local preview is used so no network request is made.
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  function validate(): SignUpErrors {
    const next: SignUpErrors = {};

    if (!values.name.trim()) next.name = "Full name is required.";

    if (!values.email.trim()) {
      next.email = "Email address is required.";
    } else if (!emailPattern.test(values.email.trim())) {
      next.email = "Enter a valid email address.";
    }

    if (!values.phone.trim()) {
      next.phone = "Phone number is required.";
    } else if (!phonePattern.test(values.phone.trim())) {
      next.phone = "Enter a valid phone number.";
    }

    const passwordError = getPasswordError(values.password);
    if (passwordError) next.password = passwordError;

    if (!values.confirmPassword) {
      next.confirmPassword = "Please confirm your password.";
    } else if (values.confirmPassword !== values.password) {
      next.confirmPassword = "Passwords do not match.";
    }

    if (!role) next.role = "Select an account type.";

    return next;
  }

  async function handleSignUpSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast({ title: "Please check the highlighted fields.", variant: "info" });
      return;
    }

    setSubmitting(true);

    try {
      let imageUrl: string | undefined;
      if (avatarFile) {
        imageUrl = await uploadImageToImgbb(avatarFile);
      }
      const { error } = await authClient.signUp.email({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        phone: values.phone.trim(),
        role,
        image: imageUrl,
        isVerified: false,
        verificationStatus: "unverified",
      });

      if (error) {
        if (error.code === "USER_ALREADY_EXISTS") {
          setErrors((current) => ({
            ...current,
            email: error.message ?? "An account with this email already exists.",
          }));
        }
        toast({
          title: "Could not create your account",
          description: error.message ?? "Please try again.",
          variant: "info",
        });
        return;
      }

      toast({ title: "Account created", description: "Welcome to HealthHelp!" });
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

  async function handleGoogleSignUp() {
    setGoogleLoading(true);

    try {
      // New Google users get role "patient" from the default in lib/auth.ts.
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
        errorCallbackURL: "/sign-up",
      });

      if (error) {
        setGoogleLoading(false);
        toast({
          title: "Google sign-up unavailable",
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
    <form noValidate onSubmit={handleSignUpSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field
            id="name"
            label="Full name"
            placeholder="Your full name"
            autoComplete="name"
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            error={errors.name}
          />
        </div>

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
          id="phone"
          label="Phone number"
          type="tel"
          placeholder="+880 1XXX-XXXXXX"
          autoComplete="tel"
          value={values.phone}
          onChange={(event) => update("phone", event.target.value)}
          error={errors.phone}
        />

        <Field
          id="password"
          label="Password"
          type="password"
          placeholder="Create a password"
          autoComplete="new-password"
          value={values.password}
          onChange={(event) => update("password", event.target.value)}
          error={errors.password}
          hint={errors.password ? undefined : "At least 6 characters with uppercase and lowercase."}
        />

        <Field
          id="confirmPassword"
          label="Confirm password"
          type="password"
          placeholder="Repeat your password"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={(event) => update("confirmPassword", event.target.value)}
          error={errors.confirmPassword}
        />
      </div>

      <ImageUpload
        id="avatar"
        preview={avatarPreview}
        fileName={avatarFile?.name}
        error={errors.avatar}
        onChange={handleImageUpload}
      />

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">I am joining as</legend>
        <div role="radiogroup" aria-label="Account type" className="grid gap-3 sm:grid-cols-2">
          {roles.map(({ value, label, description, icon: Icon }) => {
            const selected = role === value;

            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setRole(value);
                  setErrors((current) => ({ ...current, role: undefined }));
                }}
                className={cn(
                  "relative flex items-start gap-3 rounded-xl border p-4 text-left transition-all",
                  selected
                    ? "border-blue-500 bg-blue-50/60 ring-4 ring-blue-500/10 dark:border-blue-400 dark:bg-blue-950/40 dark:ring-blue-400/20"
                    : "border-slate-200 hover:border-blue-300 hover:bg-slate-50 dark:border-slate-700 dark:hover:border-blue-500 dark:hover:bg-slate-800/60"
                )}
              >
                <span
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-lg transition-colors",
                    selected
                      ? "bg-blue-600 text-white dark:bg-blue-500"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="pr-5">
                  <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {label}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {description}
                  </span>
                </span>
                {selected && (
                  <CircleCheck
                    className="absolute top-3 right-3 size-4 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
        {errors.role && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.role}</p>}
      </fieldset>

      {role === "doctor" && (
        <div className="animate-in fade-in-0 slide-in-from-top-1 flex gap-3 rounded-xl border border-teal-200 bg-teal-50/70 p-4 duration-200 dark:border-teal-900/60 dark:bg-teal-950/40">
          <ShieldCheck
            className="mt-0.5 size-5 shrink-0 text-teal-600 dark:text-teal-400"
            aria-hidden="true"
          />
          <div className="text-sm">
            <p className="font-medium text-teal-900 dark:text-teal-100">
              Professional verification required
            </p>
            <p className="mt-1 text-xs leading-relaxed text-teal-800/80 dark:text-teal-200/80">
              After registering you will complete your professional profile and upload verification
              documents, such as your medical license and ID. Doctor accounts are reviewed before
              they go live.
            </p>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:bg-blue-700 hover:shadow-md disabled:pointer-events-none disabled:opacity-70 dark:bg-blue-500 dark:shadow-blue-500/20 dark:hover:bg-blue-600"
      >
        {submitting && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
        {submitting ? "Creating account..." : "Create Account"}
      </button>

      <div className="flex items-center gap-3 text-xs text-slate-400 dark:text-slate-500">
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        or
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>

      <GoogleButton
        label="Sign up with Google"
        loadingLabel="Redirecting to Google..."
        loading={googleLoading}
        onClick={handleGoogleSignUp}
      />

      <p className="text-center text-xs leading-relaxed text-slate-400 dark:text-slate-500">
        By creating an account you agree to the HealthHelp Terms of Service and Privacy Policy.
      </p>

      <p className="text-center text-sm text-slate-500 dark:text-slate-400">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-semibold text-blue-600 transition-colors hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300"
        >
          Sign in
        </Link>
      </p>

      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </form>
  );
}
