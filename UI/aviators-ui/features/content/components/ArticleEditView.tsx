"use client";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArticleRequestDTO, ArticleStatus } from "../types/content.types";
import { createArticle } from "..";
import { JSONContent } from "@tiptap/core";
import LazySimpleEditor from "./editor/LazySimpleEditor";

export function ArticleEditView() {
  const router = useRouter();
  const dispatch = useAppDispatch();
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

  const handleSubmit = () => {
    // console.log("Post requriest: " , articleData);
    try {
      const article = dispatch(createArticle(articleData));
      article
        .unwrap()
        .then((article) => {
          router.push("/" + article.id);
        })
        .catch((error) => console.log("error article submit", error));
    } catch (err: unknown) {
      console.log("Article Creation Error: ", err);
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

  return (
    <>
      <div className="items-center justify-center ">
        <div className="m-4 p-4 border-rose-50 border rounded-xl justify-center items-center">
          <input
            id="article-title"
            className="border-none min-w-7xl"
            value={articleData.title}
            onChange={(e) =>
              setArticleData((prev: ArticleRequestDTO) => ({
                ...prev,
                title: e.target.value,
              }))
            }
            name="title"
            placeholder="Title..."
          />
        <button
          onClick={handleSubmit}
          className="text-xs ml-2.5 bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-3 py-1.5 rounded transition"
        >
          Create
        </button>
        </div>
      </div>
      <div className="m-4 p-4 min-w-dvh items-center justify-center border-rose-50 border rounded-xl">
        <textarea
          id="article-description"
          className="border-none min-w-full"
          value={articleData.summary}
          onChange={(e) =>
            setArticleData((prev: ArticleRequestDTO) => ({
              ...prev,
              summary: e.target.value,
            }))
          }
          name="description"
          placeholder="Description..."
        />
      </div>
      <div>
        <LazySimpleEditor
          onContentChange={(content: JSONContent) =>
            setArticleData((prev: ArticleRequestDTO) => ({
              ...prev,
              content: JSON.stringify(content),
            }))
          }
        />
      </div>
    </>
  );
}
