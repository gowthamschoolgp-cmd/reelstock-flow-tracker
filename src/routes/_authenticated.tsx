import { createFileRoute, Link, Outlet, redirect, useLocation, useRouter } from "@tanstack/react-router";
import { Boxes, Factory, LogOut, PackageCheck, PackagePlus, Truck, UserCog, Users } from "lucide-react";
import { toast } from "sonner";

import { LoadError } from "@/components/factory-ui";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useRole } from "@/hooks/use-factory";
import { lovable } from "@/integrations/lovable-client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: ({ context }) => {
    if (!context.session) throw redirect({ to: "/" });
  },
  component: AppLayout,
});

const NAV = [
  { to: "/stock-in", label: "Add reel", icon: PackagePlus, adminOnly: false },
  { to: "/production", label: "Production", icon: Factory, adminOnly: false },
  { to: "/packing", label: "Packing", icon: PackageCheck, adminOnly: false },
  { to: "/delivery", label: "Delivery", icon: Truck, adminOnly: true },
  { to: "/stock", label: "Stock", icon: Boxes, adminOnly: true },
  { to: "/team", label: "Team", icon: Users, adminOnly: true },
] as const;

function AccountMenu() {
  const router = useRouter();
  const { data: session } = lovable.auth.useSession();
  const user = session?.user;
  const label = user?.name ?? user?.email ?? "Account";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-10 gap-2 rounded-full px-1.5 sm:pr-3" aria-label="Account menu">
          <Avatar className="size-8">
            {user?.image ? <AvatarImage src={user.image} alt="" /> : null}
            <AvatarFallback className="bg-gradient-primary text-xs font-bold text-primary-foreground">
              {label.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-32 truncate text-sm sm:inline">{label}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="truncate">
          {label}
          {user?.email && user.email !== label ? (
            <span className="block truncate text-xs font-normal text-muted-foreground">{user.email}</span>
          ) : null}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            const { error } = lovable.auth.openAccount({ locale: "en" });
            if (error) toast.error("Could not open your account page.");
          }}
        >
          <UserCog /> Manage account
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            void lovable.auth.signOut({ callbackURL: "/" }).then(async ({ error }) => {
              if (error) toast.error("Could not sign out. Please try again.");
              else await router.invalidate();
            });
          }}
        >
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Waiting() {
  const { data: session } = lovable.auth.useSession();
  return (
    <div className="page-enter mx-auto max-w-lg rounded-2xl border bg-card p-8 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">Almost there</p>
      <h1 className="font-display mt-2 text-4xl font-extrabold uppercase">Waiting for the owner</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Your account{session?.user.email ? ` (${session.user.email})` : ""} is created. The owner has to approve you as
        a worker before you can use the app. This page opens by itself once you are approved.
      </p>
    </div>
  );
}

function AppLayout() {
  const { pathname } = useLocation();
  const role = useRole();
  const items = NAV.filter((item) => !item.adminOnly || role.data === "admin");

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-10">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-6">
            <Link to="/production" className="font-display min-w-0 truncate text-lg font-extrabold uppercase tracking-widest">
              Gowtham <span className="text-primary">Enterprises</span>
            </Link>
            {role.data ? (
              <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
                {items.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    activeProps={{ className: "bg-primary text-primary-foreground hover:text-primary-foreground" }}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {role.data === "admin" ? (
              <span className="hidden rounded-full bg-primary/15 px-2.5 py-1 text-xs font-semibold text-primary sm:inline">
                Owner
              </span>
            ) : null}
            <ThemeToggle />
            <AccountMenu />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-10">
        {role.isError ? (
          <LoadError error={role.error} />
        ) : role.data === undefined ? (
          <div className="space-y-4">
            <Skeleton className="h-12 w-64" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : role.data === null ? (
          <Waiting />
        ) : (
          <div key={pathname} className="page-enter">
            <Outlet />
          </div>
        )}
      </main>

      {role.data ? (
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t bg-background/90 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
        >
          {items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground transition-colors",
              )}
              activeProps={{ className: "text-primary" }}
            >
              <item.icon className="size-5" />
              <span className="truncate">{item.label}</span>
            </Link>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
