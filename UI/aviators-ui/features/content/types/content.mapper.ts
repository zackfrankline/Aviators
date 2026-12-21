import {
  Article,
  ArticleResponseDTO,
  Category,
  CategoryResponseDTO,
} from "./content.types";

export function toArticleModel(article: ArticleResponseDTO): Article {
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
    publishedAt: article.publishedAt,
    createdAt: article.createdAt,
    updatedAt: article.updatedAt,
  };
}
export function toArticleModelList(articles: ArticleResponseDTO[]): Article[] {
  return articles.map((article) => toArticleModel(article));
}
export function toCategoryModel(categoryDTO: CategoryResponseDTO): Category {
  return {
    id: categoryDTO.id,
    name: categoryDTO.name,
    slug: categoryDTO.slug,
    description: categoryDTO.description,
    isSubscribed: false,
    createdAt: categoryDTO.createdAt,
  };
}
export function toCategoryModelList(
  categoryDTOList: CategoryResponseDTO[],
): Category[] {
  return categoryDTOList.map((categoryDTO) => toCategoryModel(categoryDTO));
}
