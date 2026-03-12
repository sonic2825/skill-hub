export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  team: string;
}

export interface SkillListItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  ownerTeam: string;
  status: string;
  updatedAt: string;
  tags: Array<{ tag: { id: string; name: string } }>;
  ownerUser: User;
  versions: Array<{ id: string; version: string; reviewStatus: string; createdAt: string }>;
  _count: {
    downloads: number;
    versions: number;
  };
}

export interface SkillDetail extends SkillListItem {
  versions: Array<{
    id: string;
    version: string;
    changelog: string | null;
    reviewStatus: string;
    renderedHtml: string;
    bundleUri: string;
    createdAt: string;
  }>;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}
