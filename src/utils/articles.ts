import { getCollection } from "astro:content";

/** All articles, newest first. */
export async function getArticles() {
  const articles = await getCollection("articles");
  return articles.sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime(),
  );
}

// Dates in frontmatter have no time, so they're read and shown in UTC.
export const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

export const isoDate = (date: Date) => date.toISOString().slice(0, 10);

/** Estimated reading time of the Markdown source, in minutes. */
export const readingTime = (body = "") =>
  Math.max(1, Math.round(body.split(/\s+/).length / 220));
