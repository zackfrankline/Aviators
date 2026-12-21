import { JSONContent } from "@tiptap/core";

export type Category = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  isSubscribed: boolean;
  createdAt: Date | string;
};

export type CategoryResponseDTO = {
  id: string;
  name: string;
  slug: string;
  description: string;
  createdAt: string;
};

export type ArticleStatusValue = "Open" | "Working" | "Published" | "Draft";

export type Article = {
  id?: string | null;
  title: string;
  slug: string;
  summary: string;
  content: JSONContent | null;
  status: ArticleStatusValue;
  categoryId: string | null;
  authorId: string;
  bannerUrl: string | null;
  youtubeLink: string | null;
  pdfUrl: string | null;
  publishedAt: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string | null;
};

export type ArticleResponseDTO = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  status: ArticleStatusValue;
  categoryId: string | null;
  authorId: string;
  bannerUrl: string | null;
  youtubeLink: string | null;
  pdfUrl: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string | null;
};

export type ArticleRequestDTO = {
  title: string;
  summary: string;
  content: string | null;
  status: ArticleStatus;
  categoryId: string;
};

export enum ArticleStatus {
  Open = "Open",
  Working = "Working",
  Published = "Published",
  Draft = "Draft",
}
