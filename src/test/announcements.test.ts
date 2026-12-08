import { describe, expect, it } from "vitest";
import sample from "@/lib/announcement-sample.json";
import {
  articleUrl,
  filterAnnouncements,
  streamingDetails,
  type Announcement,
} from "@/lib/announcements";

const item: Announcement | undefined = sample.data[0];

describe("Announcements", () => {
  it("uses the supplied December 5 streaming date, never the December 1 article date", () => {
    if (!item) throw new Error("Missing supplied sample");
    expect(streamingDetails(item)).toEqual([
      { title: "Example Film", platform: "Netflix", date: "2026-12-05" },
    ]);
    expect(
      streamingDetails({
        ...item,
        ai: {
          ...item.ai,
          titles: item.ai.titles.map((t) => ({ ...t, releaseDate: null, dateText: null })),
        },
      })[0]?.date,
    ).toBeNull();
  });
  it("matches Netflix and OTT announcements without hiding pending stories from the full feed", () => {
    if (!item) throw new Error("Missing supplied sample");
    const pending = {
      ...item,
      id: "pending",
      ai: { ...item.ai, status: "pending", isOtt: null, titles: [] },
    };
    expect(filterAnnouncements([item, pending], "ott", "netflix-india").map((a) => a.id)).toEqual([
      "11111111-1111-4111-8111-111111111111",
    ]);
    expect(filterAnnouncements([item, pending], "all", "")).toHaveLength(2);
    expect(filterAnnouncements([item], "ott", "prime-video")).toHaveLength(0);
  });
  it("rejects script URLs in publisher links", () => {
    expect(articleUrl("javascript:alert(1)")).toBeUndefined();
    expect(articleUrl("https://publisher.example/article")).toBe(
      "https://publisher.example/article",
    );
  });
});
