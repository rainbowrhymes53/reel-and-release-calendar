import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { apiGet } from "./movies.server";
import type { City, Film, ListResult } from "./movies.types";
import type { AnnouncementsResult } from "./announcements";
import sampleAnnouncements from "./announcement-sample.json";

const FALLBACK_ERROR = "Movie listings are unavailable right now. Please try again shortly.";

export const getAnnouncements = createServerFn({ method: "GET" })
  .inputValidator((input) =>
    z
      .object({
        q: z.string().max(200).default(""),
        offset: z.number().int().min(0).default(0),
      })
      .parse(input),
  )
  .handler(async ({ data }): Promise<AnnouncementsResult> => {
    try {
      const params = new URLSearchParams({ limit: "51", offset: String(data.offset) });
      if (data.q) params.set("q", data.q);
      return await apiGet<AnnouncementsResult>(`/api/v1/announcements?${params}`);
    } catch (error) {
      console.error("Announcements feed unavailable", error);
      return {
        count: 0,
        data: data.offset === 0 && !data.q ? sampleAnnouncements.data : [],
        sample: true,
        error:
          "Live stories are unavailable. Showing the supplied example, not current news. Please try refreshing.",
      };
    }
  });

export const getCities = createServerFn({ method: "GET" }).handler(
  async (): Promise<ListResult<City>> => {
    try {
      const r = await apiGet<{ data: City[] }>("/api/v1/cities");
      return { data: r.data.map((c) => ({ slug: c.slug, name: c.name })) };
    } catch (e) {
      console.error(e);
      return { data: [], error: FALLBACK_ERROR };
    }
  },
);

export const getNowShowing = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ city: z.string() }).parse(d))
  .handler(async ({ data }): Promise<ListResult<Film>> => {
    try {
      const r = await apiGet<{ data: Film[] }>(
        `/api/v1/movies/now-showing?city=${encodeURIComponent(data.city)}`,
      );
      return { data: r.data };
    } catch (e) {
      console.error(e);
      return { data: [], error: FALLBACK_ERROR };
    }
  });

export const getComingSoon = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ city: z.string() }).parse(d))
  .handler(async ({ data }): Promise<ListResult<Film>> => {
    try {
      const r = await apiGet<{ data: Film[] }>(
        `/api/v1/movies/coming-soon?status=all&city=${encodeURIComponent(data.city)}`,
      );
      return { data: r.data };
    } catch (e) {
      console.error(e);
      return { data: [], error: FALLBACK_ERROR };
    }
  });
