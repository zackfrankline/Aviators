import { Article, ArticleResponseDTO } from "./content.types";


export function toArticleModel(article: ArticleResponseDTO) : Article {
    return {
        id: article.id,
        title: article.title,
        slug: article.slug,
        summary: article.summary,
        content: JSON.parse(article.content),
        status: article.status,
        categoryId: article.categoryId,
        authorId: article.authorId,
        bannerUrl: article.bannerUrl,
        youtubeLink: article.youtubeLink,
        pdfUrl: article.pdfUrl,
        publishedAt: article.publishedAt == null ? null : new Date(article.publishedAt),
        createdAt: new Date(article.createdAt),
        updatedAt: article.updatedAt == null ? null : new Date(article.updatedAt), 
    }
}