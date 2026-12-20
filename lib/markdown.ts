import { marked } from "marked";

/** Content comes from the site's own repository, so its HTML is trusted. */
export const renderMarkdown = (source: string): string => marked.parse(source, { async: false, gfm: true });
