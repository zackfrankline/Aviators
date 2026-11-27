"use client";

import { useState } from "react";
import { createArticle } from "@/features/content";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  ArticleRequestDTO,
  ArticleStatus,
} from "@/features/content/types/content.types";
import LazySimpleEditor from "@/features/content/components/editor/LazySimpleEditor";

export default function NewArticle() {
  const dispatch = useAppDispatch();

  const router = useRouter();
  const { user, isHydrating, isAuthenticated } = useAppSelector(
    (state) => state.auth,
  );
  const [articleData, setArticleData] = useState<ArticleRequestDTO>({
    title: "",
    summary: "",
    content: null,
    status: ArticleStatus.Working,
    categoryId: "",
  });

  // "title": "Aviator and get started vol 6",
  //     "summary": "How machine learning is optimizing flight paths asdfasdfasd.",
  //     "content": "Full article content detailing AI logistics, auto-pilot enhancements, and fuel optimization strategies...",
  //     "status": "Open",
  //     "categoryId": "5afbb737-0f8b-4e6f-a40e-84505afb664f",
  //     "bannerUrl": "http://example.com/banners/ai-aviation.jpg",
  //     "youtubeLink": "http://youtube.com/watch?v=ai123"

  const handleSubmit = () => {
    // console.log("Post requriest: " , articleData);
    try {
      const article = dispatch(createArticle(articleData));
      article.unwrap().then((article) => {
        router.push("/" + article.id);
      });
    } catch (err: unknown) {
      // console.log("Article Creation Error: ", err);
    }
  };

  useEffect(() => {
    if (isHydrating) return;
    if (!isAuthenticated || !user?.id) {
      router.replace("/login");
      return;
    }
    if (user.role !== "ROLE_ADMIN") {
      router.replace("/unauthorized");
    }
  }, [isAuthenticated, isHydrating, router, user]);

  if (isHydrating) {
    return <div className="p-8">Checking authentication...</div>;
  }

  if (!isAuthenticated || !user?.id) {
    return null;
  }

  if (user.role !== "ROLE_ADMIN") {
    return null;
  }

  // console.log(JSON.stringify(articleContent, null, 2));
  return (
    <>
      <button
        onClick={handleSubmit}
        className="text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-3 py-1.5 rounded transition"
      >
        Create
      </button>
      <div>
        <input
          id="article-title"
          className="border-none "
          value={articleData.title}
          onChange={(e) =>
            setArticleData((prev) => ({ ...prev, title: e.target.value }))
          }
          name="title"
          placeholder="Title..."
        />
        <input
          id="article-description"
          className="border-none "
          value={articleData.summary}
          onChange={(e) =>
            setArticleData((prev) => ({ ...prev, summary: e.target.value }))
          }
          name="description"
          placeholder="Description..."
        />

        <LazySimpleEditor
          onContentChange={(content) =>
            setArticleData((prev) => ({
              ...prev,
              content: JSON.stringify(content),
            }))
          }
        />
      </div>
    </>
  );
}
