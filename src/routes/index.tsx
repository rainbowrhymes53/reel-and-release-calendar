import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowDown, ChevronDown, Film, RefreshCw, Search, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  FeaturedStories,
  NewsCard,
  NewsClock,
  StoryWidget,
  StreamingWidget,
} from "@/components/NewsFeed";
import { announcementsQuery } from "@/lib/queries";
import { filterAnnouncements, TOPICS } from "@/lib/announcements";
import { cn } from "@/lib/utils";
import images from "@/assets/news-images.asset.json";

export const Route = createFileRoute("/")({
  validateSearch: (
    s: Record<string, unknown>,
  ): { q?: string; topic?: string; platform?: string } => ({
    ...(typeof s["q"] === "string" && s["q"] ? { q: s["q"].slice(0, 200) } : {}),
    ...(typeof s["topic"] === "string" && TOPICS.some((t) => t.value === s["topic"])
      ? { topic: s["topic"] }
      : {}),
    ...(typeof s["platform"] === "string" && s["platform"] ? { platform: s["platform"] } : {}),
  }),
  loaderDeps: ({ search }) => ({ q: search.q ?? "" }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureInfiniteQueryData(announcementsQuery(deps.q)),
  head: ({ loaderData, match }) => {
    const items = filterAnnouncements(
      loaderData?.pages.flatMap((p) => p.data) ?? [],
      match.search.topic ?? "all",
      match.search.platform ?? "",
    );
    const hero = items.find((s) => s.image_url)?.image_url;
    const stored: Record<string, string> = images;
    const image = hero ? (stored[hero] ?? hero) : undefined;
    return {
      meta: [
        { title: "Reelcast — Entertainment news, movies & streaming" },
        {
          name: "description",
          content:
            "Your daily entertainment feed: the latest film headlines, OTT announcements, trailers and streaming news from leading publishers.",
        },
        { property: "og:title", content: "Reelcast — Your entertainment edit" },
        {
          property: "og:description",
          content: "Fresh film headlines and streaming announcements, all in one place.",
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(image?.startsWith("https://")
          ? [
              { property: "og:image", content: image },
              { name: "twitter:image", content: image },
            ]
          : []),
      ],
    };
  },
  component: NewsHome,
});

function NewsHome() {
  const { q = "", topic = "all", platform = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useSuspenseInfiniteQuery(announcementsQuery(q));
  const [hydrated, setHydrated] = useState(false);
  const [refreshNote, setRefreshNote] = useState("");
  useEffect(() => setHydrated(true), []);
  const all = data.pages.flatMap((page) => page.data);
  const sample = data.pages[0]?.sample ?? false;
  const error = data.pages.find((p) => p.error)?.error;
  const stories = filterAnnouncements(all, topic, platform);
  const featured = stories.filter((s) => s.image_url).slice(0, 7);
  if (!featured.length && stories[0]) featured.push(stories[0]);
  const featuredIds = new Set(featured.map((s) => s.id));
  const grid = [
    ...stories.filter((s) => !featuredIds.has(s.id)),
    ...stories.filter((s) => featuredIds.has(s.id)),
  ].sort((a, b) => Number(Boolean(b.image_url)) - Number(Boolean(a.image_url)));
  const platforms = [
    ...new Map(
      all.flatMap((s) =>
        s.ai.titles.flatMap((t) =>
          t.platform ? [[t.platform.slug, t.platform.name] as const] : [],
        ),
      ),
    ).entries(),
  ].sort((a, b) => a[1].localeCompare(b[1]));
  async function refresh() {
    setRefreshNote("");
    const result = await refetch();
    setRefreshNote(
      result.data?.pages.some((p) => p.error)
        ? "Could not refresh live stories."
        : "You’re up to date",
    );
  }
  return (
    <NewsClock.Provider value={hydrated}>
      <main className="news-theme min-h-[calc(100vh-112px)] bg-background pb-12 text-foreground">
        <div className="mx-auto max-w-[1440px] px-4 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 py-5">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                <Sparkles className="size-4" />
              </span>
              <div>
                <h1 className="text-lg font-bold">Your entertainment edit</h1>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  The stories. The stars. What’s streaming.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span role="status" className="hidden text-[11px] text-muted-foreground sm:block">
                {refreshNote || "Fresh from your favourite publishers"}
              </span>
              <Button
                onClick={refresh}
                disabled={isRefetching}
                size="sm"
                className="rounded-full px-4 text-[11px]"
              >
                <RefreshCw className={cn("size-3.5", isRefetching && "motion-safe:animate-spin")} />
                {isRefetching ? "Refreshing…" : "Refresh stories"}
              </Button>
            </div>
          </div>
          <div className="mb-4 flex items-center justify-between gap-3 border-b">
            <div className="flex min-w-0 flex-1 gap-5 overflow-x-auto whitespace-nowrap">
              {TOPICS.map((t) => (
                <Button
                  key={t.value}
                  variant="ghost"
                  onClick={() => navigate({ search: (s) => ({ ...s, topic: t.value }) })}
                  aria-pressed={topic === t.value}
                  className={cn(
                    "h-11 shrink-0 rounded-none border-b-2 px-0 text-[12px] hover:bg-transparent hover:text-primary",
                    topic === t.value
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground",
                  )}
                >
                  {t.value === "all" && <Sparkles className="size-3.5" />}
                  {t.label}
                </Button>
              ))}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="shrink-0 text-[11px]">
                  <Film className="size-3.5" />
                  <span className="hidden sm:inline">
                    {platforms.find(([slug]) => slug === platform)?.[1] ?? "All platforms"}
                  </span>
                  <ChevronDown className="size-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="news-theme">
                <DropdownMenuItem
                  onSelect={() =>
                    navigate({
                      search: (s) =>
                        (() => {
                          const next = { ...s };
                          delete next.platform;
                          return next;
                        })(),
                    })
                  }
                >
                  All platforms
                </DropdownMenuItem>
                {platforms.map(([slug, name]) => (
                  <DropdownMenuItem
                    key={slug}
                    onSelect={() => navigate({ search: (s) => ({ ...s, platform: slug }) })}
                  >
                    {name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          {q && (
            <div className="mb-4 flex items-center gap-2 text-sm">
              <Search className="size-4 text-primary" />
              <span>
                Stories matching <strong>“{q}”</strong>
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="size-6"
                aria-label="Clear search"
                onClick={() =>
                  navigate({
                    search: (s) =>
                      (() => {
                        const next = { ...s };
                        delete next.q;
                        return next;
                      })(),
                  })
                }
              >
                <X />
              </Button>
            </div>
          )}
          {error && (
            <p
              role="alert"
              className="mb-4 rounded-md border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          {stories.length > 0 ? (
            <div className="news-grid">
              <FeaturedStories
                key={`${q}-${topic}-${platform}`}
                stories={featured}
                sample={sample}
              />
              {grid.slice(0, 3).map((s) => (
                <NewsCard key={s.id} story={s} sample={sample} />
              ))}
              <StoryWidget stories={stories} sample={sample} />
              {grid.slice(3, 6).map((s) => (
                <NewsCard key={s.id} story={s} sample={sample} />
              ))}
              <StreamingWidget stories={stories} sample={sample} />
              <StoryWidget stories={stories} engaging sample={sample} />
              {grid.slice(6).map((s) => (
                <NewsCard key={s.id} story={s} sample={sample} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 py-20 text-center">
              <Search className="size-8 text-muted-foreground" />
              <h2 className="text-lg font-semibold">No stories found</h2>
              <p className="text-sm text-muted-foreground">
                Try another search, topic or platform.
              </p>
              <Button variant="outline" onClick={() => navigate({ search: {} })}>
                All stories
              </Button>
            </div>
          )}
          {hasNextPage && !sample && (
            <div className="mt-7 flex justify-center">
              <Button
                variant="outline"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
              >
                <ArrowDown className={cn(isFetchingNextPage && "motion-safe:animate-pulse")} />
                {isFetchingNextPage ? "Loading stories…" : "More stories"}
              </Button>
            </div>
          )}
          <footer className="mt-8 flex flex-wrap justify-between gap-2 border-t pt-4 text-[10px] text-muted-foreground">
            <span>Reelcast · Your daily dose of entertainment</span>
            <span>Stories belong to their respective publishers</span>
          </footer>
        </div>
      </main>
    </NewsClock.Provider>
  );
}
