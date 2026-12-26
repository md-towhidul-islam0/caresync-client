"use client";

import Link from "next/link";
import { Menu } from "@base-ui/react/menu";
import {
  CalendarClock,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Settings,
  Stethoscope,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";

export function getRoleLink(role?: string | null) {
  return role === "doctor"
    ? { href: "/doctor/patients", label: "Schedule Queue", icon: Stethoscope }
    : role === "patient"
      ? { href: "/patient/appointments", label: "My Appointments", icon: CalendarClock }
      : null;
}

const itemClass =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none select-none data-[highlighted]:bg-slate-100 data-[highlighted]:text-blue-600 dark:text-slate-200 dark:data-[highlighted]:bg-slate-800 dark:data-[highlighted]:text-teal-300";

export function UserAvatar({
  name,
  image,
  className,
}: {
  name: string;
  image?: string | null;
  className?: string;
}) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- avatars can come from Google or ImgBB
      <img src={image} alt={name} className={cn("size-8 rounded-full object-cover", className)} />
    );
  }
  


  return (
    <span
      className={cn(
        "grid size-8 place-items-center rounded-full bg-blue-600 text-xs font-semibold text-white",
        className
      )}
      aria-hidden="true"
    >
      {initials || "U"}
    </span>
  );
}

type UserMenuProps = {
  name: string;
  email: string;
  image?: string | null;
  role?: string | null;
  onSignOut: () => void;
};

export function UserMenu({ name, email, image, role, onSignOut }: UserMenuProps) {
  const roleLink = getRoleLink(role);
  const RoleIcon = roleLink?.icon;
      const { 
        data: session, 
        isPending, //loading state
        error, //error object
        refetch //refetch the session
    } = authClient.useSession() 

  return (
    <Menu.Root>
      <Menu.Trigger className="flex items-center gap-2 rounded-full border border-slate-200 py-1 pr-2.5 pl-1 transition-colors outline-none select-none hover:border-blue-200 hover:bg-blue-50/60 focus-visible:ring-4 focus-visible:ring-blue-500/10 dark:border-slate-700 dark:hover:border-teal-500/40 dark:hover:bg-slate-800 dark:focus-visible:ring-teal-400/20">
        <UserAvatar name={name} image={image} />
        <span className="max-w-32 truncate text-sm font-medium text-slate-700 dark:text-slate-200">{name}</span>
        <ChevronDown className="size-3.5 text-slate-400 dark:text-slate-500" aria-hidden="true" />
      </Menu.Trigger>

      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={10} className="z-50">
          <Menu.Popup className="min-w-64 origin-[var(--transform-origin)] rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/5 outline-none transition-[scale,opacity] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/40">
            <div className="px-3 py-2">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{name}</p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{email}</p>
            </div>

            <Menu.Separator className="my-1.5 h-px bg-slate-100 dark:bg-slate-800" />

            <Menu.LinkItem render={<Link href={`/${session?.user.role}`} />} closeOnClick className={itemClass}>
              <LayoutDashboard className="size-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
              Dashboard
            </Menu.LinkItem>
            {roleLink && RoleIcon && (
              <Menu.LinkItem render={<Link href={roleLink.href} />} closeOnClick className={itemClass}>
                <RoleIcon className="size-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                {roleLink.label}
              </Menu.LinkItem>
            )}
            <Menu.LinkItem render={<Link href={`/${session?.user.role}/profile`} />} closeOnClick className={itemClass}>
              <Settings className="size-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
              Profile settings
            </Menu.LinkItem>

            <Menu.Separator className="my-1.5 h-px bg-slate-100 dark:bg-slate-800" />

            <Menu.Item
              onClick={onSignOut}
              className={cn(
                itemClass,
                "text-red-600 data-[highlighted]:bg-red-50 data-[highlighted]:text-red-700 dark:text-red-400 dark:data-[highlighted]:bg-red-950/40 dark:data-[highlighted]:text-red-300"
              )}
            >
              <LogOut className="size-4" aria-hidden="true" />
              Log out
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
