"use client";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { Article } from "../types/content.types";
import { useEffect, useState } from "react";
import {  getArticleById } from "..";
import LazySimpleEditor from "./editor/LazySimpleEditor";

export function ArticlePostView({
  articleId,
  initialArticle,
}: Readonly<{
  articleId: string;
  initialArticle: Article | null;
}>) {
  const dispatch = useAppDispatch();
  const [adminFetchFailed, setAdminFetchFailed] = useState<boolean>(false);

  const cachedArticle = useAppSelector((state) =>
    state.content.articles.find((a) => a.id === articleId),
  );
  const { accessToken, user, isHydrating } = useAppSelector(
    (state) => state.auth,
  );

  const isAdmin =
    Boolean(accessToken) && Boolean(user?.role?.includes("ROLE_ADMIN"));

  // 1. Hydrate Redux with the public SSR article if Redux doesn't have `content` yet
  //   useEffect(() => {
  //     if (initialArticle && !cachedArticle?.content) {
  //       dispatch(upsertArticle(initialArticle));
  //     }
  //   }, [initialArticle, cachedArticle, dispatch]);

  // 2. If user is ROLE_ADMIN and article isn't in Redux (e.g. unpublished draft), fetch with token + cookie
  useEffect(() => {
    if (!isHydrating && isAdmin && !initialArticle && !cachedArticle?.content) {
      dispatch(getArticleById(articleId))
        .unwrap()
        .catch(() => setAdminFetchFailed(true));
    }
  }, [
    articleId,
    isHydrating,
    isAdmin,
    initialArticle,
    cachedArticle,
    dispatch,
  ]);

  // Prefer Redux version (includes unpublished drafts), fallback to SSR published article
  const article = cachedArticle?.content ? cachedArticle : initialArticle;

  if (!article) {
    // Give ROLE_ADMIN a brief loading state while auth hydrates & fetches the draft
    if (isHydrating || (isAdmin && !adminFetchFailed)) {
      return (
        <div className="mx-auto max-w-3xl py-10 px-4 text-center text-gray-500">
          Loading article...
        </div>
      );
    }
    return (
      <div className="mx-auto max-w-3xl py-10 px-4 text-center text-gray-500">
        Article not found.
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-3xl py-10 px-4">
      <div className="flex flex-col items-center justify-center">
        <h1 className="text-3xl font-bold">{article.title}</h1>
        <p className="text-sm text-gray-500 mt-2">
          Description: {article.summary}
        </p>
        {/* <div className="flex items-center justify-center"> */}

        <LazySimpleEditor
          content={article.content ? structuredClone(article.content) : null}
          readOnly
        />
        {/* </div> */}
      </div>
    </article>
  );
}
