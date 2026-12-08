import { createContext, useContext, useState } from "react";
import { format, formatDistanceToNowStrict, isValid, parseISO } from "date-fns";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Flame,
  MoreHorizontal,
  Radio,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  articleUrl,
  categoryLabel,
  engagingAnnouncements,
  streamingDetails,
  type Announcement,
} from "@/lib/announcements";
import images from "@/assets/news-images.asset.json";
import { cn } from "@/lib/utils";

export const NewsClock = createContext(false);
const storedImages: Record<string, string> = images;

export function StoryImage({
  story,
  featured = false,
}: {
  story: Announcement;
  featured?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const src = story.image_url ? (storedImages[story.image_url] ?? story.image_url) : null;
  if (!src || failed)
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-secondary px-6 text-center text-muted-foreground">
        <Clapperboard className="size-10 opacity-40" />
        <span className="text-xs font-semibold uppercase">
          {story.publisher || story.source_name}
        </span>
      </div>
    );
  return (
    <img
      src={src}
      alt=""
      loading={featured ? "eager" : "lazy"}
      fetchPriority={featured ? "high" : "auto"}
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
    />
  );
}

function storyTime(value: string | null, relative: boolean) {
  if (!value) return "";
  const date = parseISO(value);
  if (!isValid(date)) return "";
  if (!relative) return format(date, "d MMM");
  return formatDistanceToNowStrict(date, { addSuffix: true })
    .replace("minutes", "min")
    .replace("minute", "min")
    .replace("hours", "h")
    .replace("hour", "h");
}

export function SourceLine({ story, overlay = false }: { story: Announcement; overlay?: boolean }) {
  const relative = useContext(NewsClock);
  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-1.5 text-[11px]",
        overlay ? "text-on-image/85" : "text-muted-foreground",
      )}
    >
      <span
        className={cn(
          "flex size-4 shrink-0 items-center justify-center rounded-sm text-[9px] font-bold",
          overlay ? "bg-on-image text-image-shade" : "bg-source-mark text-source-mark-foreground",
        )}
      >
        {(story.publisher || story.source_name).slice(0, 1)}
      </span>
      <span className="truncate">{story.publisher || story.source_name}</span>
      {story.published_at && (
        <>
          <span aria-hidden="true">·</span>
          <time className="shrink-0" dateTime={story.published_at}>
            {storyTime(story.published_at, relative)}
          </time>
        </>
      )}
    </div>
  );
}

export function NewsCard({ story, sample = false }: { story: Announcement; sample?: boolean }) {
  const detail = streamingDetails(story)[0];
  return (
    <article className="news-card group flex min-w-0 flex-col overflow-hidden rounded-lg border bg-card">
      <a
        href={sample ? undefined : articleUrl(story.source_url)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-0 flex-1 flex-col focus-visible:outline-2 focus-visible:outline-primary"
        aria-label={story.title}
      >
        <div className="relative h-[166px] shrink-0 overflow-hidden">
          <StoryImage story={story} />
          {detail?.platform && (
            <span className="absolute bottom-2 left-2 rounded-sm bg-card/95 px-2 py-1 text-[10px] font-semibold text-card-foreground">
              {detail.platform}
            </span>
          )}
        </div>
        <div className="flex min-h-0 flex-1 flex-col p-3.5">
          <SourceLine story={story} />
          <h2 className="mt-2 line-clamp-3 text-[15px] font-bold leading-[1.45] text-card-foreground group-hover:text-primary">
            {story.title}
          </h2>
          <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-[10px] text-muted-foreground">
            <span>{categoryLabel(story.ai.category)}</span>
            <ArrowUpRight className="size-3.5 shrink-0" />
          </div>
        </div>
      </a>
    </article>
  );
}

export function FeaturedStories({
  stories,
  sample = false,
}: {
  stories: Announcement[];
  sample?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const currentIndex = index % Math.max(stories.length, 1);
  const story = stories[currentIndex];
  if (!story) return null;
  return (
    <section
      aria-label="Featured stories"
      aria-roledescription="carousel"
      className="news-feature group relative col-span-2 overflow-hidden rounded-lg bg-image-shade text-on-image"
    >
      <a
        href={sample ? undefined : articleUrl(story.source_url)}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute inset-0"
        aria-label={story.title}
      >
        <StoryImage key={story.id} story={story} featured />
        <div className="news-image-overlay absolute inset-0" />
        <span className="absolute left-5 top-4 inline-flex items-center gap-1.5 rounded-sm bg-image-shade/50 px-2 py-1 text-[10px] font-bold uppercase">
          <Radio className="size-3 text-live" />
          The spotlight
        </span>
        <div className="absolute inset-x-5 bottom-12">
          <SourceLine story={story} overlay />
          <h2
            aria-live="polite"
            className="mt-2 line-clamp-3 max-w-xl text-[23px] font-bold leading-[1.3] sm:text-[26px]"
          >
            {story.title}
          </h2>
        </div>
      </a>
      {stories.length > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            title="Previous story"
            aria-label="Previous story"
            onClick={() => setIndex((i) => (i - 1 + stories.length) % stories.length)}
            className="absolute left-2 top-[42%] h-10 w-7 rounded-sm bg-image-shade/35 text-on-image hover:bg-image-shade/70 hover:text-on-image"
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            title="Next story"
            aria-label="Next story"
            onClick={() => setIndex((i) => (i + 1) % stories.length)}
            className="absolute right-2 top-[42%] h-10 w-7 rounded-sm bg-image-shade/35 text-on-image hover:bg-image-shade/70 hover:text-on-image"
          >
            <ChevronRight />
          </Button>
          <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-0.5">
            {stories.map((s, i) => (
              <Button
                key={s.id}
                variant="ghost"
                size="icon"
                aria-label={`Show featured story ${i + 1}`}
                aria-pressed={i === currentIndex}
                onClick={() => setIndex(i)}
                className="h-5 w-5 rounded-full hover:bg-on-image/15"
              >
                <span
                  className={cn(
                    "h-1.5 rounded-full bg-on-image transition-all",
                    i === currentIndex ? "w-4" : "w-1.5 opacity-50",
                  )}
                />
              </Button>
            ))}
          </div>
          <span className="absolute bottom-4 right-4 text-[10px] text-on-image/70">
            {currentIndex + 1} / {stories.length}
          </span>
        </>
      )}
    </section>
  );
}

export function StoryWidget({
  stories,
  engaging = false,
  sample = false,
}: {
  stories: Announcement[];
  engaging?: boolean;
  sample?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [oldest, setOldest] = useState(false);
  const ordered = engaging
    ? engagingAnnouncements(stories)
    : oldest
      ? [...stories].reverse()
      : stories;
  const title = engaging ? "Top engaging news" : "Top stories";
  return (
    <section
      aria-label={title}
      className="news-card news-widget flex min-w-0 flex-col rounded-lg border bg-card"
    >
      <div className="flex items-center justify-between gap-2 border-b px-3.5 py-2.5">
        <h2 className="flex items-center gap-2 text-[13px] font-bold">
          {engaging ? (
            <TrendingUp className="size-4 text-engaging" />
          ) : (
            <Flame className="size-4 text-hot" />
          )}
          {title}
        </h2>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-6 text-muted-foreground"
              title={`${title} options`}
              aria-label={`${title} options`}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="news-theme" align="end">
            {!engaging && (
              <DropdownMenuItem onSelect={() => setOldest((s) => !s)}>
                {oldest ? "Newest first" : "Oldest first"}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onSelect={() => setExpanded((s) => !s)}>
              {expanded ? "Show fewer stories" : "Show more stories"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3.5">
        {ordered.slice(0, expanded ? 10 : 3).map((story) => (
          <a
            key={story.id}
            href={sample ? undefined : articleUrl(story.source_url)}
            target="_blank"
            rel="noopener noreferrer"
            className="block border-b py-3 last:border-0 hover:text-primary"
          >
            <SourceLine story={story} />
            <h3 className="mt-1.5 line-clamp-2 text-[12px] font-semibold leading-relaxed">
              {story.title}
            </h3>
            {engaging && story.duplicate_count > 0 && (
              <p className="mt-1 text-[10px] text-engaging">
                {story.duplicate_count} related {story.duplicate_count === 1 ? "report" : "reports"}
              </p>
            )}
          </a>
        ))}
      </div>
      <div className="flex items-center justify-between px-3 py-1">
        <span className="text-[10px] text-muted-foreground">
          {engaging ? "By related reports" : "Latest headlines"}
        </span>
        <Button
          variant="link"
          size="sm"
          className="px-0 text-[11px]"
          onClick={() => setExpanded((s) => !s)}
        >
          {expanded ? "See less" : "See more"}
          <ArrowDown className={cn("size-3", expanded && "rotate-180")} />
        </Button>
      </div>
    </section>
  );
}

export function StreamingWidget({
  stories,
  sample = false,
}: {
  stories: Announcement[];
  sample?: boolean;
}) {
  const items = stories
    .flatMap((story) => streamingDetails(story).map((detail) => ({ story, detail })))
    .slice(0, 4);
  return (
    <section
      aria-label="Streaming spotlight"
      className="news-card news-widget flex min-w-0 flex-col rounded-lg border bg-card"
    >
      <h2 className="flex items-center gap-2 border-b px-3.5 py-3 text-[13px] font-bold">
        <Clapperboard className="size-4 text-primary" />
        Streaming spotlight
      </h2>
      <div className="min-h-0 flex-1 overflow-y-auto px-3.5">
        {items.length === 0 ? (
          <p className="py-6 text-sm text-muted-foreground">
            No streaming titles in these stories.
          </p>
        ) : (
          items.map(({ story, detail }, i) => (
            <a
              key={`${story.id}-${i}`}
              href={sample ? undefined : articleUrl(story.source_url)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 border-b py-3 last:border-0 hover:text-primary"
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-[11px] font-bold text-primary">
                {detail.platform.slice(0, 1)}
              </div>
              <div className="min-w-0">
                <p className="line-clamp-1 text-[12px] font-bold">{detail.title}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {detail.platform}
                  {detail.date
                    ? ` · ${/^\d{4}-\d{2}-\d{2}$/.test(detail.date) ? format(parseISO(detail.date), "d MMM") : detail.date}`
                    : ""}
                </p>
              </div>
            </a>
          ))
        )}
      </div>
      <p className="border-t px-3.5 py-3 text-[10px] text-muted-foreground">
        From the latest streaming announcements
      </p>
    </section>
  );
}
