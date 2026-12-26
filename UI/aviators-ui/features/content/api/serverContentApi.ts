import {
  Article,
  ArticleResponseDTO,
  toArticleModel,
  toArticleModelList,
} from "@/features/content";

const API_BASE_URL = process.env.INTERNAL_API_URL || "http://api-gateway:8080";

//const API_BASE_URL = "http://localhost:8080";

export async function getPublicArticleById(
  articleId: string,
): Promise<Article | null> {
  const res = await fetch(`${API_BASE_URL}/api/content/articles/${articleId}`, {
    headers: { "Content-Type": "application/json" },
    next: { revalidate: 60 }, // Fast cached HTML for SEO & guests
  });
  if (!res.ok) return null;

  const dto: ArticleResponseDTO = await res.json();
  return toArticleModel(dto);
}

export async function getPublicArticleList(): Promise<Article[]> {
  const result = await fetch(`${API_BASE_URL}/api/content/articles`, {
    headers: { "Content-Type": "application/json" },
    next: { revalidate: 60 },
  });
  if (!result.ok) return [];

  const dtos: ArticleResponseDTO[] = await result.json();
  return toArticleModelList(dtos);
}
