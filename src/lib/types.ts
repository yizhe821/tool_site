export interface AppEnv {
  DB?: D1Database;
  ADMIN_USERNAME?: string;
  ADMIN_PASSWORD_HASH?: string;
  SESSION_SECRET?: string;
}

export type PublishStatus = "draft" | "published";
export type NavStatus = "hidden" | "published";

export interface TutorialMeta {
  slug: string;
  category: string;
  tags: string[];
  status: PublishStatus;
  sortOrder: number;
  summaryOverride: string | null;
  updatedAt: string;
}

export interface TutorialSummary {
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  status: PublishStatus;
  sortOrder: number;
  publishedAt: string;
  updatedAt: string | null;
}

export interface NavLink {
  id: string;
  title: string;
  url: string;
  category: string;
  description: string | null;
  icon: string | null;
  status: NavStatus;
  sortOrder: number;
  updatedAt: string;
}

export interface AdminUser {
  username: string;
}
