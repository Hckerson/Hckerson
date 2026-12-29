import type { RssChannel, RssItem } from "@/lib/types/feed";

const XML_ENTITIES: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&apos;",
};

export const escapeXml = (value: string): string =>
    value.replace(/[&<>"']/g, (char) => XML_ENTITIES[char] ?? char);

export const toRfc822 = (isoDate: string): string =>
    new Date(`${isoDate}T00:00:00Z`).toUTCString();

const element = (name: string, value: string): string =>
    `<${name}>${escapeXml(value)}</${name}>`;

const renderItem = (item: RssItem): string =>
    [
        "<item>",
        element("title", item.title),
        element("link", item.link),
        `<guid isPermaLink="true">${escapeXml(item.link)}</guid>`,
        element("pubDate", toRfc822(item.publishedAt)),
        element("description", item.summary),
        ...item.categories.map((category) => element("category", category)),
        "</item>",
    ].join("");

export const buildRssFeed = (channel: RssChannel): string =>
    [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
        "<channel>",
        element("title", channel.title),
        element("link", channel.siteUrl),
        element("description", channel.description),
        element("language", channel.language),
        `<atom:link href="${escapeXml(channel.feedUrl)}" rel="self" type="application/rss+xml"/>`,
        ...(channel.items[0]
            ? [element("lastBuildDate", toRfc822(channel.items[0].publishedAt))]
            : []),
        ...channel.items.map(renderItem),
        "</channel>",
        "</rss>",
    ].join("\n");
