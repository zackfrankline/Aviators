"use client";

import { notFound } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { use, useEffect, useState } from "react";
import LazySimpleEditor from "@/features/content/components/editor/LazySimpleEditor";
import { Article, getArticleById } from "@/features/content";

type Props = {
  params: Promise<{ "article-id": string }>;
};

// 2. Main Article Page Component
export default function ArticlePostPage({ params }: Props) {
  // Await params and extract the hyphenated key
  const { "article-id": id } = use(params);
  const dispatch = useAppDispatch();
  const { articles } = useAppSelector((state) => state.content);
  const isHydrating = useAppSelector((state) => state.auth.isHydrating);
  const [article, setArticle] = useState<Article | null | undefined>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isHydrating) return;

    let active = true;

    async function loadArticle() {
      try {
        if (articles.some((article) => article.id === id)) {
          // console.log("Article Found: ", article?.content);
          const result = articles.find((article) => article.id === id);
          if (active && result) {
            setArticle({
              ...result,
              content: result.content,
              publishedAt: result.publishedAt
                ? new Date(result.publishedAt)
                : null,
              createdAt: new Date(result.createdAt),
              updatedAt: result.updatedAt ? new Date(result.updatedAt) : null,
            });
          }
        } else {
          // console.log("Article fetch required by ID:", id);
          const result = await dispatch(getArticleById(id)).unwrap();
          // console.log("Article fetch required by ID:", result.content);
          if (active) {
            setArticle({
              ...result,
              content: JSON.parse(result.content),
              publishedAt: result.publishedAt
                ? new Date(result.publishedAt)
                : null,
              createdAt: new Date(result.createdAt),
              updatedAt: result.updatedAt ? new Date(result.updatedAt) : null,
            });
          }
        }
      } catch (err: unknown) {
        if (active) {
          setError(typeof err === "string" ? err : "Unable to load article.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadArticle();

    return () => {
      active = false;
    };
  }, [dispatch, id, articles, article?.content, isHydrating]);

  if (loading) return <p>Loading article...</p>;
  if (error) return <p role="alert">{error}</p>;
  // Triggers app/not-found.tsx (or default 404) if slug doesn't exist
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-3xl py-10 px-4">
      <div className="flex flex-col items-center justify-center">
        <h1 className="text-3xl font-bold">{article.title}</h1>
        <p className="text-sm text-gray-500 mt-2">
          Description: {article.summary}
        </p>
        {/* <div className="flex items-center justify-center"> */}
        <LazySimpleEditor content={article.content} readOnly />
        {/* </div> */}
      </div>
    </article>
  );
}
