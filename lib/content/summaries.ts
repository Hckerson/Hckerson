import type {
    CaseStudy,
    CaseStudySummary,
    Post,
    PostSummary,
} from "@/lib/types/content";

export const toCaseStudySummary = (study: CaseStudy): CaseStudySummary => {
    const summary: Partial<CaseStudy> & CaseStudySummary = {
        ...study,
        readingMinutes: study.parsed.readingMinutes,
    };
    delete summary.body;
    delete summary.parsed;
    return summary;
};

export const toPostSummary = (post: Post): PostSummary => {
    const summary: Partial<Post> & PostSummary = {
        ...post,
        readingMinutes: post.parsed.readingMinutes,
    };
    delete summary.body;
    delete summary.parsed;
    return summary;
};
