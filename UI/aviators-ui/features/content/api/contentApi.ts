import { api } from "@/lib/api/client";
import {
  Article,
  CategoryResponseDTO,
  ArticleRequestDTO,
  ArticleResponseDTO,
  toArticleModel,
  toArticleModelList,
  Category,
  toCategoryModelList,
} from "@/features/content";

export const contentApi = {
  loadInitialContent: async (): Promise<{
    articles: Article[];
    categories: Category[];
  }> => {
    const [articlesRes, categoriesRes] = await Promise.all([
      api.get<ArticleResponseDTO[]>("/api/content/articles"),
      api.get<CategoryResponseDTO[]>("/api/content/categories"),
    ]);
    // console.log("load Initial Content",articlesRes.data);
    return {
      articles: toArticleModelList( articlesRes.data),
      categories: toCategoryModelList(categoriesRes.data),
    };
  },

  loadArticleByCategory: async (
    categoryId: string | null,
  ): Promise<{ articles: Article[]; categoryId: string | null }> => {
    const url = categoryId
      ? `/api/content/articles/public?categoryId=${categoryId}`
      : "/api/content/articles/public";
    const response = await api.get<ArticleResponseDTO[]>(url);
    return { articles: toArticleModelList(response.data), categoryId };
  },

  createArticle: async (article: ArticleRequestDTO): Promise<Article> => {
    const response = await api.post<Article>("/api/content/articles", article);
    return response.data;
  },

  getArticleById: async (articleId: string): Promise<Article> => {
    const response = await api.get<ArticleResponseDTO>(
      "/api/content/articles/" + articleId,
    );
    // console.log("Article Response" , response.data.content);
    return toArticleModel(response.data);
  },
};
