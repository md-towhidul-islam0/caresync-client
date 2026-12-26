"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Clock,
  Headphones,
  Loader2,
  Lock,
  Mail,
  MapPin,
  PhoneCall,
  Send,
  TicketCheck,
} from "lucide-react";
import { ToastViewport, useToast } from "@/components/ui/toast";
import { useSession } from "@/lib/auth-client";

interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  status: string;
  type: string;
  createdAt: string;
}

interface HubLocation {
  id: string;
  name: string;
  address: string;
  bbox: string;
  marker: string;
}

const HUB_LOCATIONS: HubLocation[] = [
  {
    id: "dhaka",
    name: "Dhaka Support Center",
    address: "Dhanmondi, Dhaka 1205, Bangladesh",
    bbox: "90.3650,23.7350,90.3900,23.7550",
    marker: "23.7461,90.3742",
  },
  {
    id: "chattogram",
    name: "Chattogram Care Desk",
    address: "GEC Circle, Chattogram, Bangladesh",
    bbox: "91.8100,22.3450,91.8350,22.3650",
    marker: "22.3569,91.8215",
  },
  {
    id: "sylhet",
    name: "Sylhet Support Hub",
    address: "Zindabazar, Sylhet, Bangladesh",
    bbox: "91.8550,24.8850,91.8800,24.9050",
    marker: "24.8949,91.8687",
  },
];

export function ContactClient() {
  const { data: session, isPending: sessionLoading } = useSession();
  const { toasts, toast, dismiss } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isTicket, setIsTicket] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [selectedHub, setSelectedHub] = useState<HubLocation>(HUB_LOCATIONS[0]);

  useEffect(() => {
    if (session?.user) {
      setName((prev) => prev || session.user.name || "");
      setEmail((prev) => prev || session.user.email || "");
    }
  }, [session?.user]);

  const fetchTickets = useCallback(async () => {
    if (!session?.user) return;
    setTicketsLoading(true);
    try {
      const res = await fetch("/api/contact", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as SupportTicket[];
        setTickets(data);
      }
    } catch {
      // Silently ignore background fetch errors; user can retry on submit
    } finally {
      setTicketsLoading(false);
    }
  }, [session?.user]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    if (name.trim().length < 2) {
      setFormError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError("Please enter a valid email address.");
      return;
    }
    if (subject.trim().length < 3) {
      setFormError("Please enter a subject (at least 3 characters).");
      return;
    }
    if (message.trim().length < 10) {
      setFormError("Please enter a message (at least 10 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          isTicket,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const errMsg = data?.error || "Failed to submit your request.";
        setFormError(errMsg);
        toast({
          title: "Submission failed",
          description: errMsg,
          variant: "info",
        });
        return;
      }

      toast({
        title: isTicket ? "Support ticket created" : "Message sent",
        description: "Our support team has received your request.",
        variant: "success",
      });

      setSubject("");
      setMessage("");
      if (session?.user) {
        fetchTickets();
      }
    } catch {
      const errMsg = "Network error. Please check your connection and try again.";
      setFormError(errMsg);
      toast({
        title: "Network error",
        description: errMsg,
        variant: "info",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <ToastViewport toasts={toasts} onDismiss={dismiss} />

      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        {/* Emergency Helpline Banner */}
        <div className="mb-10 rounded-md border border-rose-200 bg-rose-50 p-5 shadow-xs sm:p-6 dark:border-rose-900/60 dark:bg-rose-950/40">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-rose-600 text-white">
                <AlertTriangle className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-rose-950 sm:text-lg dark:text-rose-100">
                  Medical Emergency Helpline
                </h2>
                <p className="mt-1 text-sm text-rose-900/90 dark:text-rose-200/90">
                  For life-threatening emergencies in Bangladesh, call{" "}
                  <strong className="font-bold">999</strong> (National Emergency Service)
                  immediately or visit the nearest hospital emergency department.
                </p>
              </div>
            </div>
            <a
              href="tel:999"
              className="inline-flex shrink-0 items-center gap-2 rounded-[3px] bg-rose-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-rose-700"
            >
              <PhoneCall className="size-4" aria-hidden="true" />
              Call 999
            </a>
          </div>
        </div>

        {/* Main Grid: Contact Form + Support Hotlines */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Contact Form */}
          <section
            aria-labelledby="contact-form-heading"
            className="rounded-md bg-white p-6 shadow-[2px_4px_14px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.05] sm:p-8 lg:col-span-7 dark:bg-slate-900 dark:ring-slate-800"
          >
            <h2
              id="contact-form-heading"
              className="text-2xl font-extrabold tracking-tight text-blue-900 dark:text-sky-100"
            >
              Send Us a Message
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              Have a question about appointments, payments, or specialist verification? Fill out the
              form below.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              {formError && (
                <div
                  role="alert"
                  className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
                >
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 uppercase dark:text-slate-200">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="mt-1.5 w-full rounded-sm border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700 uppercase dark:text-slate-200">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-sm border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-semibold text-slate-700 uppercase dark:text-slate-200">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="How can we help?"
                  className="mt-1.5 w-full rounded-sm border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-700 uppercase dark:text-slate-200">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your inquiry or issue..."
                  className="mt-1.5 w-full rounded-sm border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>

              {session?.user && (
                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={isTicket}
                    onChange={(e) => setIsTicket(e.target.checked)}
                    className="size-4 rounded border-slate-300 text-teal-600 focus:ring-teal-600 dark:border-slate-600 dark:bg-slate-900"
                  />
                  <span>Track this request in my Support Ticket dashboard</span>
                </label>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-[3px] bg-teal-600 px-6 text-sm font-bold text-white shadow-[2px_4px_10px_rgba(13,148,136,0.28)] transition-[translate,background-color] duration-200 hover:-translate-y-0.5 hover:bg-teal-700 disabled:pointer-events-none disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="size-4" aria-hidden="true" />
                    Submit Request
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Support Hotlines & Availability */}
          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-md bg-[#08376b] p-6 text-white shadow-[0_18px_40px_-15px_rgba(8,55,107,0.4)] sm:p-8">
              <p className="text-[11px] font-semibold tracking-[0.28em] text-teal-300 uppercase">
                Support Channels
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
                Customer Support &amp; Hours
              </h2>
              <p className="mt-2 text-sm leading-6 text-blue-100/85">
                Our patient care coordinators are available to assist with booking, rescheduling,
                and payment inquiries.
              </p>

              <dl className="mt-6 space-y-5 border-t border-white/15 pt-6 text-sm">
                <div className="flex items-start gap-3.5">
                  <Headphones className="mt-0.5 size-5 shrink-0 text-teal-300" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-white">Patient Support Desk</dt>
                    <dd className="mt-0.5 text-blue-100/85">
                      Submit a ticket or contact form for tracked assistance.
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 size-5 shrink-0 text-teal-300" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-white">Support Email</dt>
                    <dd className="mt-0.5 text-blue-100/85">support@healthhelp.demo</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock className="mt-0.5 size-5 shrink-0 text-teal-300" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-white">Availability</dt>
                    <dd className="mt-0.5 text-blue-100/85">
                      Saturday – Thursday: 8:00 AM – 10:00 PM (BST)
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            {/* Support Ticket System */}
            <div className="rounded-md bg-[#edf8fa] p-6 ring-1 ring-teal-900/[0.06] sm:p-7 dark:bg-slate-900 dark:ring-slate-800">
              <div className="flex items-center gap-2.5">
                <TicketCheck className="size-5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                <h2 className="text-lg font-bold text-blue-900 dark:text-sky-100">Support Ticket Tracker</h2>
              </div>

              {sessionLoading ? (
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Checking your session...</p>
              ) : !session?.user ? (
                <div className="mt-3 space-y-3">
                  <p className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <Lock className="mt-0.5 size-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                    Sign in to submit tracked support tickets and view their status.
                  </p>
                  <Link
                    href="/sign-in"
                    className="inline-flex h-9 items-center justify-center rounded-[3px] bg-blue-900 px-4 text-xs font-bold text-white transition-colors hover:bg-blue-800"
                  >
                    Sign In to Track Tickets
                  </Link>
                </div>
              ) : ticketsLoading ? (
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Loading your tickets...</p>
              ) : tickets.length === 0 ? (
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                  You have no support tickets yet. Check &ldquo;Track this request&rdquo; in the
                  form to create one.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {tickets.slice(0, 4).map((ticket) => (
                    <li
                      key={ticket.id}
                      className="rounded-sm bg-white p-3.5 shadow-xs ring-1 ring-slate-900/[0.04] dark:bg-slate-800 dark:ring-slate-700"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-bold text-blue-900 dark:text-sky-100">
                          {ticket.subject}
                        </p>
                        <span className="shrink-0 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700 capitalize dark:bg-teal-950/50 dark:text-teal-300">
                          {ticket.status}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">{ticket.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>

        {/* Interactive Map Section */}
        <section aria-labelledby="map-heading" className="mt-14 lg:mt-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.32em] text-teal-600 uppercase sm:text-xs dark:text-teal-400">
                Visit Us
              </p>
              <h2
                id="map-heading"
                className="mt-2 text-2xl font-extrabold tracking-tight text-blue-900 sm:text-3xl dark:text-sky-100"
              >
                Healthcare Support Locations
              </h2>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Support hubs">
              {HUB_LOCATIONS.map((hub) => {
                const active = hub.id === selectedHub.id;
                return (
                  <button
                    key={hub.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedHub(hub)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-teal-600 text-white"
                        : "bg-[#edf8fa] text-blue-900 hover:bg-teal-100 dark:bg-slate-800 dark:text-sky-100 dark:hover:bg-slate-700"
                    }`}
                  >
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {hub.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 overflow-hidden rounded-md bg-white shadow-[2px_4px_14px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.05] dark:bg-slate-900 dark:ring-slate-800">
            <div className="border-b border-slate-100 px-5 py-3 text-xs font-medium text-slate-600 dark:border-slate-800 dark:text-slate-300">
              Showing: <strong className="text-blue-900 dark:text-sky-100">{selectedHub.name}</strong> —{" "}
              {selectedHub.address}
            </div>
            <iframe
              title={`Map of ${selectedHub.name}`}
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${selectedHub.bbox}&layer=mapnik&marker=${selectedHub.marker}`}
              className="h-72 w-full border-0 sm:h-96"
              loading="lazy"
            />
          </div>
        </section>
      </div>
    </>
  );
}
