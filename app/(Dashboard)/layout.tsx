import Link from "next/link";
import { Home } from "lucide-react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./components/app-sidebar";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="flex min-h-screen w-full flex-col">
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-2.5">
          <SidebarTrigger />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <Home className="h-3.5 w-3.5" />
            Back Home
          </Link>
        </div>
        <div className="flex-1">{children}</div>
        <footer className="border-t border-border/60 bg-background/80 px-6 py-4 text-xs text-muted-foreground">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 sm:flex-row">
            <p>© {new Date().getFullYear()} HealthHelp. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <Link href="/about" className="transition-colors hover:text-foreground">
                About
              </Link>
              <Link href="/contact" className="transition-colors hover:text-foreground">
                Support
              </Link>
              <span className="text-border">•</span>
              <span className="text-[11px]">Admin Console</span>
            </div>
          </div>
        </footer>
      </main>
    </SidebarProvider>
  );
}
