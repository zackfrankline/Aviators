// components/ArticleFeed.tsx
"use client";

import { useAppSelector } from "@/lib/store/hooks";
import type { Article } from "../types/content.types";
import Link from "next/link";
// import {api} from "@/app/api/axiosIntance"

const getPlainText = (content: Article["content"]): string => {
  if (!content) return "";
  if (typeof content.text === "string") return content.text;
  return content.content?.map(getPlainText).join(" ") ?? "";
};

const getArticlePreview = (content: Article["content"]): string => {
  const text = getPlainText(content).replace(/\s+/g, " ").trim();
  return text.length > 200 ? `${text.slice(0, 200)}...` : text;
};

export function ArticleFeed() {
  // const articles = dummyArticles;
  const { articles, articlesLoading } = useAppSelector(
    (state) => state.content,
  );

  if (articlesLoading) {
    return <div className="p-6 text-slate-400">Filtering articles...</div>;
  }

  if (articles.length === 0) {
    return (
      <div className="p-8 text-center text-slate-500">
        No published articles found in this category.
      </div>
    );
  }

  const getFormattedDate = (date: Date | string | null): string => {
    if (!date) return "";
    const formatter = new Intl.DateTimeFormat("en-US", {
      month: "short", // 'Nov', 'Sep', etc.
      year: "numeric", // '2026'
      timeZone: "UTC",
    });

    // Using formatToParts to combine with a comma: "Nov, 2026"
    const parts = formatter.formatToParts(new Date(date));
    const month = parts.find((p) => p.type === "month")?.value;
    const year = parts.find((p) => p.type === "year")?.value;

    return `${month}, ${year}`;
  };

  return (
    <div className="p-6 flex-1 overflow-scroll">
      {articles.map((article) => (
        <article
          key={article.id}
          className="  p-5 my-2 flex flex-col justify-between border-b-2 border-secondary"
        >
          <div>
            <Link href={`/${article.id}`}>
              <div className="flex">
                <p className="text-sm text-secondary-foreground line-clamp-3 mb-2">
                  {/* {article.authorId +
                  " : " + */}
                  {getFormattedDate(article.publishedAt)}
                </p>
              </div>
              <h2 className="text-lg font-bold text-foreground mb-1 cursor-pointer">
                {article.title}
              </h2>
              <p className="text-sm text-secondary-foreground line-clamp-3 mb-2 cursor-pointer">
                {article.summary}
              </p>
              <p className="text-sm text-secondary-foreground line-clamp-3 mb-2 cursor-pointer">
                {getArticlePreview(article.content)}
              </p>
            </Link>
          </div>

          {/* <div className="flex items-center justify-between border-t border-slate-800 pt-4">
            <span className="text-xs text-indigo-400 font-medium">
              Published
            </span>
          </div> */}
        </article>
      ))}
    </div>
  );
}
