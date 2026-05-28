import type { NavLink, TutorialSummary } from "../../lib/types";

export interface ApiTutorials {
  ok: boolean;
  tutorials: TutorialSummary[];
}

export interface ApiNav {
  ok: boolean;
  links: NavLink[];
}

export interface NavForm {
  title: string;
  url: string;
  category: string;
  description: string;
  icon: string;
  status: string;
  sortOrder: number;
}
