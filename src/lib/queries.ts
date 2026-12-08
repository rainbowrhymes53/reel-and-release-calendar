import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { getAnnouncements, getCities, getComingSoon, getNowShowing } from "./movies.functions";
import { PAGE_SIZE } from "./announcements";

const STALE = 1000 * 60 * 30;

export const announcementsQuery = (q = "") =>
  infiniteQueryOptions({
    queryKey: ["announcements", q],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => getAnnouncements({ data: { q, offset: pageParam } }),
    getNextPageParam: (last, pages) =>
      !last.error && last.data.length === PAGE_SIZE ? pages.length * PAGE_SIZE : undefined,
    staleTime: 1000 * 60 * 5,
  });

export const citiesQuery = () =>
  queryOptions({ queryKey: ["cities"], queryFn: () => getCities(), staleTime: STALE });

export const nowShowingQuery = (city: string) =>
  queryOptions({
    queryKey: ["now-showing", city],
    queryFn: () => getNowShowing({ data: { city } }),
    staleTime: STALE,
  });

export const comingSoonQuery = (city: string) =>
  queryOptions({
    queryKey: ["coming-soon", city],
    queryFn: () => getComingSoon({ data: { city } }),
    staleTime: STALE,
  });
