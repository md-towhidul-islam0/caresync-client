"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Info, LayoutDashboard, LogOut, Mail, Menu, MessageCircle, Phone, Settings, X } from "lucide-react";
import logo from "@/image/HealthHelp Caring Heart Logo.png";
import { getRoleLink, UserAvatar, UserMenu } from "@/components/layout/user-menu";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { authClient } from "@/lib/auth-client";
import { clearApiToken } from "@/lib/api-client";

const mainLinks = [
  { label: "Home", href: "/" },
  { label: "Find Specialists", href: "/specialists" },
  { label: "Departments", href: "/departments" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "AI Health Assistant", href: "/ai-health-assistant" },
];

const secondaryLinks = [
  { label: "About", href: "/about", icon: Info },
  { label: "Contact", href: "/contact", icon: MessageCircle },
];

function isActive(pathname: string, href: string) {
  if (href.includes("#")) return false;
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const { data: session, isPending } = authClient.useSession();
  const roleLink = getRoleLink(session?.user.role);
  const RoleIcon = roleLink?.icon;

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/doctor") ||
    pathname.startsWith("/patient")
  ) {
    return null;
  }

  const closeMenu = () => setOpenPath(null);

  async function handleSignOut() {
    closeMenu();
    clearApiToken();
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-slate-950">
      {/* Top bar */}
      <div className="hidden border-b border-slate-100 dark:border-slate-800 md:block">
        <div className="flex h-9  items-center justify-between px-4 text-xs text-slate-500 dark:text-slate-400 sm:px-6 lg:px-10 xl:px-16">
          <div className="flex items-center gap-6">
            <a
              href="tel:+8801893727352"
              className="flex items-center gap-1.5 transition-colors hover:text-blue-600 dark:hover:text-teal-400"
            >
              <Phone className="size-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
              +880 1893727352
            </a>
            <a
              href="mailto:contact@healthhelp.com.bd"
              className="flex items-center gap-1.5 transition-colors hover:text-blue-600 dark:hover:text-teal-400"
            >
              <Mail className="size-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
              contact@healthhelp.com.bd
            </a>
          </div>

          <div className="flex items-center gap-6">
            {secondaryLinks.map(({ label, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(pathname, href) ? "page" : undefined}
                className={`flex items-center gap-1.5 transition-colors hover:text-blue-600 dark:hover:text-teal-400 ${
                  isActive(pathname, href)
                    ? "font-medium text-blue-600 dark:text-teal-400"
                    : ""
                }`}
              >
                <Icon className="size-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Main navbar */}
      <div className="border-b border-slate-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:border-slate-800 dark:bg-slate-950/95 dark:supports-[backdrop-filter]:bg-slate-950/80">
        <nav
          aria-label="Primary navigation"
          className="flex h-20 w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 xl:px-16"
        >
          <Link href="/" aria-label="HealthHelp home" className="shrink-0" onClick={closeMenu}>
            <span className="relative block h-10 w-40 overflow-hidden sm:h-11 sm:w-44 dark:rounded-lg dark:bg-white/95">
              <Image
                src={logo}
                alt="HealthHelp"
                fill
                loading="eager"
                sizes="176px"
                className="object-cover object-[50%_44%]"
              />
            </span>
          </Link>

          <div className="hidden items-center gap-7 xl:flex">
            {mainLinks.map(({ label, href }) => {
              const active = isActive(pathname, href);

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`relative py-1 text-sm font-medium transition-colors after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-full after:origin-left after:scale-x-0 after:rounded-full after:bg-blue-600 after:transition-transform after:duration-200 hover:text-blue-600 hover:after:scale-x-100 dark:after:bg-teal-400 dark:hover:text-teal-400 ${
                    active ? "text-blue-600 after:scale-x-100 dark:text-teal-400" : "text-slate-700 dark:text-slate-200"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            {isPending ? (
              <div className="hidden h-10 w-36 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800 xl:block" aria-hidden="true" />
            ) : session ? (
              <div className="hidden xl:block">
                <UserMenu
                  name={session.user.name}
                  email={session.user.email}
                  image={session.user.image}
                  role={session.user.role}
                  onSignOut={handleSignOut}
                />
              </div>
            ) : (
              <div className="hidden items-center gap-2 xl:flex">
                <Link
                  href="/sign-in"
                  className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-blue-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-teal-400"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:bg-blue-700 hover:shadow-md"
                >
                  Get Started
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setOpenPath(open ? null : pathname)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="inline-flex size-10 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 hover:text-blue-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-teal-400 xl:hidden"
            >
            {open ? (
              <X className="size-6" aria-hidden="true" />
            ) : (
              <Menu className="size-6" aria-hidden="true" />
            )}
          </button>
          </div>
        </nav>

        {/* Mobile menu */}
        {open && (
          <div
            id="mobile-menu"
            className="animate-in fade-in-0 slide-in-from-top-2 border-t border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-950 duration-200 xl:hidden"
          >
            <nav aria-label="Mobile navigation" className="w-full px-4 py-4 sm:px-6 lg:px-10 xl:px-16">
              <div className="flex flex-col gap-1">
                {[...mainLinks, ...secondaryLinks].map(({ label, href }) => {
                  const active = isActive(pathname, href);

                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={closeMenu}
                      aria-current={active ? "page" : undefined}
                      className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-teal-400"
                          : "text-slate-700 hover:bg-slate-50 hover:text-blue-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-teal-400"
                      }`}
                    >
                      {label}
                    </Link>
                  );
                })}
              </div>

              {session ? (
                <div className="mt-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="flex items-center gap-3 px-3 pb-3">
                    <UserAvatar name={session.user.name} image={session.user.image} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {session.user.name}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{session.user.email}</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <Link
                      href={`/${session.user.role}`}
                      onClick={closeMenu}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-blue-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-teal-400"
                    >
                      <LayoutDashboard className="size-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                      Dashboard
                    </Link>
                    {roleLink && RoleIcon && (
                      <Link
                        href={roleLink.href}
                        onClick={closeMenu}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-blue-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-teal-400"
                      >
                        <RoleIcon className="size-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                        {roleLink.label}
                      </Link>
                    )}
                    <Link
                      href="/profile"
                      onClick={closeMenu}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-blue-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-teal-400"
                    >
                      <Settings className="size-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                      Profile settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <LogOut className="size-4" aria-hidden="true" />
                      Log out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <Link
                    href="/sign-in"
                    onClick={closeMenu}
                    className="rounded-full border border-slate-200 px-4 py-2.5 text-center text-sm font-medium text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 dark:border-slate-700 dark:text-slate-200 dark:hover:border-teal-500/40 dark:hover:bg-slate-800 dark:hover:text-teal-400"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/sign-up"
                    onClick={closeMenu}
                    className="rounded-full bg-blue-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400"
                  >
                    Get Started
                  </Link>
                </div>
              )}

              <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <a
                  href="tel:+8801969908181"
                  className="flex items-center gap-2 transition-colors hover:text-blue-600 dark:hover:text-teal-400"
                >
                  <Phone className="size-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                  +880 1969-908181
                </a>
                <a
                  href="mailto:contact@healthhelp.com.bd"
                  className="flex items-center gap-2 transition-colors hover:text-blue-600 dark:hover:text-teal-400"
                >
                  <Mail className="size-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                  contact@healthhelp.com.bd
                </a>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
