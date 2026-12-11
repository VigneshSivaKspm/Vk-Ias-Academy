import { DEFAULT_WEBSITE_SETTINGS, INITIAL_ARTICLES, INITIAL_COURSES } from './catalogData.js';
import type { SiteContent } from './sitePages.js';

/** The bundled catalogue, used at build time (static hosting has no database). */
export const STATIC_SITE_CONTENT: SiteContent = {
  settings: DEFAULT_WEBSITE_SETTINGS,
  courses: INITIAL_COURSES,
  articles: INITIAL_ARTICLES,
  hasFaculty: false,
  hasResults: false,
};
