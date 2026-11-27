import { api } from "@/lib/api/client";
import { Article, Category } from "@/features/content";
import { ArticleRequestDTO, ArticleResponseDTO } from "../types/content.types";

export const contentApi = {
  loadInitialContent: async (): Promise<{
    articles: Article[];
    categories: Category[];
  }> => {
    const [articlesRes, categoriesRes] = await Promise.all([
      api.get<Article[]>("/api/content/articles"),
      api.get<Category[]>("/api/content/categories"),
    ]);
    // console.log("load Initial Content",articlesRes.data);
    return {
      articles: articlesRes.data,
      categories: categoriesRes.data,
    };
  },

  loadArticleByCategory: async (categoryId: string | null) : Promise<{articles: Article[], categoryId: string | null}> =>{
    const url = categoryId
        ? `/api/content/articles/public?categoryId=${categoryId}`
        : "/api/content/articles/public";
      const response = await api.get<Article[]>(url);
      return { articles: response.data, categoryId };
  },

  createArticle: async (article: ArticleRequestDTO) : Promise<Article> => {
    const response = await api.post<Article>("/api/content/articles", article);
    return response.data;
  },

  getArticleById : async (articleId : string) : Promise<ArticleResponseDTO> => {
    const response = await api.get<ArticleResponseDTO>('/api/content/articles/' + articleId);
    // console.log("Article Response" , response.data.content);
    return response.data;
  }
};
