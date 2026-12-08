import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Clapperboard, Globe, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const linkCls =
  "rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";
const activeCls = "bg-secondary text-foreground";

export function SiteHeader() {
  const location = useRouterState({ select: (s) => s.location });
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const news = location.pathname === "/";
  useEffect(
    () => setQuery(new URLSearchParams(location.searchStr).get("q") ?? ""),
    [location.searchStr],
  );
  if (news)
    return (
      <header className="news-theme sticky top-0 z-40 border-b bg-card text-foreground">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-4 lg:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Clapperboard className="size-5" />
            </span>
            <span className="text-[24px] font-extrabold">
              reelcast<span className="text-primary">.</span>
            </span>
          </Link>
          <form
            role="search"
            className="order-3 flex h-10 w-full items-center rounded-full border bg-background pl-4 sm:order-none sm:w-auto sm:flex-1 sm:max-w-[570px]"
            onSubmit={(e) => {
              e.preventDefault();
              navigate({ to: "/", search: query.trim() ? { q: query.trim() } : {} });
            }}
          >
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <Input
              aria-label="Search entertainment"
              placeholder="Search movies, shows and stories"
              value={query}
              maxLength={200}
              onChange={(e) => setQuery(e.target.value)}
              className="h-full border-0 bg-transparent text-[12px] shadow-none focus-visible:ring-0"
            />
            <Button
              variant="ghost"
              size="icon"
              title="Search stories"
              aria-label="Search stories"
              type="submit"
              className="mr-1 size-8 shrink-0 rounded-full text-primary"
            >
              <Search className="size-4" />
            </Button>
          </form>
          <span className="flex shrink-0 items-center gap-1.5 text-[11px] text-muted-foreground">
            <Globe className="size-3.5" />
            India edition
          </span>
        </div>
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-[1440px] gap-6 overflow-x-auto px-4 lg:px-8"
        >
          <Link
            to="/"
            className="flex h-10 shrink-0 items-center border-b-2 border-primary text-[12px] font-semibold text-primary"
          >
            Discover
          </Link>
          <Link
            to="/now-showing"
            className="flex h-10 shrink-0 items-center text-[12px] text-muted-foreground hover:text-primary"
          >
            Now showing
          </Link>
          <Link
            to="/calendar"
            className="flex h-10 shrink-0 items-center text-[12px] text-muted-foreground hover:text-primary"
          >
            Theatre calendar
          </Link>
          <Link
            to="/ott"
            className="flex h-10 shrink-0 items-center text-[12px] text-muted-foreground hover:text-primary"
          >
            OTT releases
          </Link>
        </nav>
      </header>
    );
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground">
            <Clapperboard className="size-5" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight">Reelcast</span>
        </Link>
        <nav className="flex items-center gap-1">
          <Link
            to="/"
            className={linkCls}
            activeProps={{ className: activeCls }}
            activeOptions={{ exact: true, includeSearch: false }}
          >
            Discover
          </Link>
          <Link
            to="/now-showing"
            className={linkCls}
            activeProps={{ className: activeCls }}
            activeOptions={{ exact: true, includeSearch: false }}
          >
            Now showing
          </Link>
          <Link to="/calendar" className={linkCls} activeProps={{ className: activeCls }}>
            Theatre calendar
          </Link>
          <Link to="/ott" className={linkCls} activeProps={{ className: activeCls }}>
            OTT releases
          </Link>
        </nav>
      </div>
    </header>
  );
}
