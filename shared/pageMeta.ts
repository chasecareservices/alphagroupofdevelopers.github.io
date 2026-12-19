/**
 * Title and description for each page.
 *
 * Used twice:
 * - at build time (vite.config.ts) to write a separate HTML file per page, so
 *   search engines and link previews see the right title and the page is
 *   served with HTTP 200 instead of GitHub Pages' 404 fallback;
 * - in the browser (client/src/App.tsx) to update the tab title when a
 *   visitor moves between pages.
 */

export const SITE_URL = "https://alphagroupofdevelopers.com";
export const SITE_NAME = "AlphaGroupOfDevelopers";

export interface PageMeta {
  /** Full <title>, including the site name. */
  title: string;
  description: string;
  /** Keep the page out of search results. */
  noindex?: boolean;
}

export const PAGE_META: Record<string, PageMeta> = {
  "/": {
    title: `${SITE_NAME} | High-Reliability Software Engineering & Digital Infrastructure`,
    description:
      "AlphaGroupOfDevelopers is a software engineering team in Accra, Ghana, building reliable web platforms, custom software and digital infrastructure for businesses and institutions.",
  },
  "/services": {
    title: `Services | ${SITE_NAME}`,
    description:
      "Web and digital platforms, custom software engineering, and system stability and security work from AlphaGroupOfDevelopers in Accra, Ghana.",
  },
  "/projects": {
    title: `Projects | ${SITE_NAME}`,
    description:
      "Selected live projects built by AlphaGroupOfDevelopers: e-commerce stores, management systems and business platforms.",
  },
  "/team": {
    title: `Our Team | ${SITE_NAME}`,
    description:
      "Meet the engineers and designers behind AlphaGroupOfDevelopers, a software team based in Accra, Ghana.",
  },
  "/insights": {
    title: `Insights | ${SITE_NAME}`,
    description:
      "Articles from the AlphaGroupOfDevelopers team on building reliable software for African markets.",
  },
  "/events": {
    title: `Events & Gallery | ${SITE_NAME}`,
    description: "Photos of the AlphaGroupOfDevelopers team at Ghana tech meetups, summits and roundtables, plus our flyers.",
  },
  "/contact": {
    title: `Contact Us | ${SITE_NAME}`,
    description:
      "Start a project with AlphaGroupOfDevelopers. Send an inquiry, email us, or message us on WhatsApp. Based in Accra, Ghana.",
  },
  "/terms": {
    title: `Terms of Service | ${SITE_NAME}`,
    description: "Terms of service for the AlphaGroupOfDevelopers website and services.",
  },
  "/privacy": {
    title: `Privacy Policy | ${SITE_NAME}`,
    description: "How AlphaGroupOfDevelopers collects, uses and protects your information.",
  },
  "/licensing": {
    title: `Licensing | ${SITE_NAME}`,
    description: "Licensing information for software and content from AlphaGroupOfDevelopers.",
  },
  "/admin": {
    title: `Admin | ${SITE_NAME}`,
    description: "Site administration.",
    noindex: true,
  },
};

export const NOT_FOUND_META: PageMeta = {
  title: `Page Not Found | ${SITE_NAME}`,
  description: "The page you are looking for does not exist.",
  noindex: true,
};

export function getPageMeta(path: string): PageMeta {
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path;
  return PAGE_META[clean] ?? NOT_FOUND_META;
}
