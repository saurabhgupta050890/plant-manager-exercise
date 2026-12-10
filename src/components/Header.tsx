import { Link, useRouterState } from "@tanstack/react-router";
import { cn } from "cn";
import {
  BoxesIcon,
  ClipboardListIcon,
  CpuIcon,
  FactoryIcon,
  LayoutDashboardIcon,
  MenuIcon,
  XIcon,
} from "lucide-react";
import { useState, type ComponentType } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Menubar } from "@/components/ui/menubar";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

type AppRoutePath = "/" | "/inventory" | "/orders" | "/machines";

interface NavItem {
  to: AppRoutePath;
  label: string;
  description: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  exact: boolean;
}

const NAV_ITEMS: readonly NavItem[] = [
  {
    to: "/",
    label: "Dashboard",
    description: "Plant overview, charts, and critical alerts",
    icon: LayoutDashboardIcon,
    exact: true,
  },
  {
    to: "/inventory",
    label: "Inventory",
    description: "Manage plant stock, materials, and spares",
    icon: BoxesIcon,
    exact: false,
  },
  {
    to: "/orders",
    label: "Orders",
    description: "Track parts and replenishment orders",
    icon: ClipboardListIcon,
    exact: false,
  },
  {
    to: "/machines",
    label: "Machines",
    description: "Monitor machine status and maintenance",
    icon: CpuIcon,
    exact: false,
  },
];

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const isRouteActive = (to: AppRoutePath, exact: boolean) => {
    if (exact) {
      return pathname === to;
    }
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  return (
    <header
      id="header"
      className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur-xl backdrop-saturate-150 supports-backdrop-filter:bg-background/65"
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="flex items-center gap-2 font-semibold tracking-tight text-foreground"
          >
            <FactoryIcon className="size-5 text-primary" aria-hidden={true} />
            <span>Plant Manager</span>
          </Link>

          <nav aria-label="Main navigation" className="hidden md:flex">
            <Menubar className="h-9 gap-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.to, item.exact);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    role="menuitem"
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-2xl px-3 py-1 text-sm font-medium transition-colors outline-hidden select-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4" aria-hidden={true} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </Menubar>
          </nav>
        </div>

        <div className="flex items-center gap-1">
          <ThemeToggle />

          <div className="md:hidden">
            <DropdownMenu open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                  />
                }
              >
                {mobileMenuOpen ? <XIcon aria-hidden={true} /> : <MenuIcon aria-hidden={true} />}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={8} className="w-64 md:hidden">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Navigation</DropdownMenuLabel>
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = isRouteActive(item.to, item.exact);
                    return (
                      <DropdownMenuItem
                        key={item.to}
                        render={<Link to={item.to} aria-current={active ? "page" : undefined} />}
                        className={cn(
                          "cursor-pointer items-start gap-2.5 px-2.5 py-2",
                          active && "bg-foreground/10 text-foreground",
                        )}
                      >
                        <Icon
                          className={cn(
                            "mt-0.5",
                            active ? "text-foreground" : "text-muted-foreground",
                          )}
                          aria-hidden={true}
                        />
                        <div className="flex flex-col gap-0.5">
                          <span className="leading-none font-medium">{item.label}</span>
                          <span className="text-xs text-muted-foreground">{item.description}</span>
                        </div>
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
