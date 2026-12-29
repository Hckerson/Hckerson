export type RssItem = {
    title: string;
    link: string;
    summary: string;
    publishedAt: string;
    categories: readonly string[];
};

export type RssChannel = {
    title: string;
    description: string;
    language: string;
    siteUrl: string;
    feedUrl: string;
    items: readonly RssItem[];
};
