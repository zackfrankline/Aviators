import { ArticlePostView, getPublicArticleById } from "@/features/content";

type Props = {
  params: Promise<{ "article-id": string }>;
};

// 2. Main Article Page Component
export default async function ArticlePostPage({ params }: Readonly<Props>) {
  const { "article-id": id } = await params;

  const article = await getPublicArticleById(id);

  console.log("server article page",  article);

  return <ArticlePostView articleId={id} initialArticle={article} />;
}
