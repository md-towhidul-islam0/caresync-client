import type { Metadata } from "next";
import { ContactClient } from "@/components/contact/contact-client";

export const metadata: Metadata = {
  title: "Contact Us | HealthHelp",
  description:
    "Reach HealthHelp support, view emergency helpline details, locate support hubs, or track your support tickets.",
};

export default function ContactPage() {
  return (
    <main className="flex-1 bg-white dark:bg-slate-950">
      {/* Hero Section */}
      <section
        aria-labelledby="contact-hero-heading"
        className="relative isolate overflow-hidden bg-[#08376b] py-16 sm:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(24,86,156,0.5),transparent_68%)]"
        />

        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold tracking-[0.32em] text-teal-300 uppercase sm:text-xs">
            We&apos;re Here to Help
          </p>
          <h1
            id="contact-hero-heading"
            className="mt-3 text-3xl leading-[1.15] font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl"
          >
            Contact HealthHelp Support
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-blue-50/90 sm:text-base">
            Whether you need help booking a specialist, managing an appointment, or checking
            payment receipts, our team is ready to assist you.
          </p>
        </div>
      </section>

      <ContactClient />
    </main>
  );
}
