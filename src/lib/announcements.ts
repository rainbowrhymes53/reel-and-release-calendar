export interface AnnouncementTitle {
  title: string;
  kind: string | null;
  platform: { slug: string; name: string } | null;
  platformText: string | null;
  releaseDate: string | null;
  dateText: string | null;
  languages: string[];
}

export interface Announcement {
  id: string;
  title: string;
  source_url: string;
  published_at: string | null;
  source_name: string;
  publisher: string;
  duplicate_count: number;
  image_url: string | null;
  ai: {
    status: string;
    isOtt: boolean | null;
    category: string | null;
    summary: string | null;
    titles: AnnouncementTitle[];
  };
}

export interface AnnouncementsResult {
  count: number;
  data: Announcement[];
  error?: string;
  sample?: boolean;
}

export const PAGE_SIZE = 51;
export const TOPICS = [
  { value: "all", label: "For you" },
  { value: "ott", label: "OTT & streaming" },
  { value: "theatre", label: "In theatres" },
  { value: "trailer_teaser", label: "Trailers" },
  { value: "review", label: "Reviews" },
  { value: "celebrity_other", label: "Celebrities" },
] as const;

export function filterAnnouncements(items: Announcement[], topic: string, platform: string) {
  return items.filter((item) => {
    const matchesTopic =
      topic === "all" ||
      (topic === "ott"
        ? item.ai.isOtt === true
        : topic === "theatre"
          ? ["theatrical_release", "box_office", "production_casting"].includes(
              item.ai.category ?? "",
            )
          : item.ai.category === topic);
    return matchesTopic && (!platform || item.ai.titles.some((t) => t.platform?.slug === platform));
  });
}

export function streamingDetails(item: Announcement) {
  // An article timestamp is not a streaming release date.
  return item.ai.titles
    .filter((t) => t.platform || t.platformText)
    .map((t) => ({
      title: t.title,
      platform: t.platform?.name ?? t.platformText ?? "",
      date: t.releaseDate ?? t.dateText,
    }));
}

export function engagingAnnouncements(items: Announcement[]) {
  // Related report counts are the only available signal, not likes or comments.
  return [...items].sort((a, b) => b.duplicate_count - a.duplicate_count);
}

export function categoryLabel(category: string | null) {
  const labels: Record<string, string> = {
    ott_release_date: "OTT releases",
    ott_now_streaming: "Now streaming",
    ott_other: "Streaming",
    theatrical_release: "In theatres",
    trailer_teaser: "Trailers",
    box_office: "Box office",
    review: "Reviews",
    production_casting: "Film news",
    awards_event: "Awards",
    celebrity_other: "Entertainment",
  };
  return labels[category ?? ""] ?? "Entertainment";
}

export function articleUrl(url: string) {
  try {
    const parsed = new URL(url);
    return ["https:", "http:"].includes(parsed.protocol) ? parsed.href : undefined;
  } catch {
    return undefined;
  }
}
