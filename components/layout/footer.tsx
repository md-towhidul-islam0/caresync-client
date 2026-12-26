import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import logo from "@/image/HealthHelp Caring Heart Logo.png";
import {
  FacebookIcon,
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
} from "@/components/layout/social-icons";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Find Doctors", href: "/specialists" },
  { label: "Departments", href: "/departments" },
  { label: "Appointments", href: "/my-appointments" },
  { label: "About Us", href: "/about" },
];

const patientLinks = [
  { label: "Book Appointment", href: "/specialists" },
  { label: "My Appointments", href: "/my-appointments" },
  { label: "Patient Dashboard", href: "/patient" },
  { label: "Help Center", href: "/contact" },
];

const doctorLinks = [
  { label: "Join as Doctor", href: "/sign-up" },
  { label: "Doctor Dashboard", href: "/doctor" },
  { label: "Verification", href: "/about#verification" },
];

// Replace with HealthHelp's official profiles when they are available.
const socialLinks = [
  { label: "Facebook", href: "https://www.facebook.com", Icon: FacebookIcon },
  { label: "LinkedIn", href: "https://www.linkedin.com", Icon: LinkedinIcon },
  { label: "Instagram", href: "https://www.instagram.com", Icon: InstagramIcon },
  { label: "GitHub", href: "https://github.com", Icon: GithubIcon },
];

// Placeholder contact details — replace with the real ones before launch.
const contactDetails = [
  { label: "Email", value: "contact@healthhelp.example", Icon: Mail },
  { label: "Phone", value: "+880 1XXX-XXXXXX", Icon: Phone },
  { label: "Location", value: "City, Country", Icon: MapPin },
];

const footerLinkClass =
  "rounded-sm text-sm text-slate-500 underline-offset-4 transition-colors hover:text-blue-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-slate-400 dark:hover:text-teal-400";

const bottomLinkClass =
  "rounded-sm underline-offset-4 transition-colors hover:text-blue-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-slate-400 dark:hover:text-teal-400";

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <nav aria-label={title}>
      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {links.map(({ label, href }) => (
          <li key={label}>
            <Link href={href} className={footerLinkClass}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto w-full border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="w-full px-4 py-12 sm:px-6 sm:py-14 lg:px-10 xl:px-16">
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-10 xl:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))_minmax(0,1.15fr)] xl:gap-x-12">
          <div className="sm:col-span-2 lg:col-span-4 xl:col-span-1">
            <Link
              href="/"
              aria-label="HealthHelp home"
              className="inline-block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
            >
              <span className="relative block h-12 w-48 overflow-hidden sm:h-14 sm:w-56 dark:rounded-lg dark:bg-white/95">
                <Image
                  src={logo}
                  alt="HealthHelp"
                  fill
                  sizes="224px"
                  className="object-cover object-[50%_44%]"
                />
              </span>
            </Link>

            <p className="mt-4 text-sm font-semibold text-teal-700 dark:text-teal-400">
              Your Health, Our Priority
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              HealthHelp connects you with verified medical specialists for in-person and online
              consultations, making quality care simpler and easier to reach.
            </p>

            <nav aria-label="Social media" className="mt-6">
              <ul className="flex items-center gap-2">
                {socialLinks.map(({ label, href, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${label} (opens in a new tab)`}
                      title={label}
                      className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-teal-500/40 dark:hover:bg-slate-800 dark:hover:text-teal-400"
                    >
                      <Icon className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <FooterColumn title="Quick Links" links={quickLinks} />
          <FooterColumn title="For Patients" links={patientLinks} />
          <FooterColumn title="For Doctors" links={doctorLinks} />

          <nav aria-label="Contact information">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Contact</h3>
            <address className="mt-4 space-y-4 not-italic">
              {contactDetails.map(({ label, value, Icon }) => (
                <div key={label} className="flex items-start gap-2.5">
                  <Icon className="mt-0.5 size-4 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                  <div className="min-w-0 text-sm">
                    <p className="text-xs text-slate-400 dark:text-slate-500">{label}</p>
                    <p className="mt-0.5 break-words text-xs text-slate-500 dark:text-slate-400 xl:text-sm">{value}</p>
                  </div>
                </div>
              ))}
            </address>
          </nav>
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800">
        <div className="flex w-full flex-col gap-3 px-4 py-5 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10 xl:px-16">
          <p>© {new Date().getFullYear()} HealthHelp. All rights reserved.</p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <li>
                <Link href="/privacy-policy" className={bottomLinkClass}>
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className={bottomLinkClass}>
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
