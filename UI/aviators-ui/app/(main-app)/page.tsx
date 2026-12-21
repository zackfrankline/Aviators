// app/page.tsx
"use client";

import { useEffect } from "react";
import { ArticleFeed } from "@/features/content";
import Sidebar from "@/components/layout/Sidebar";
import { fetchInitialData } from "@/features/content/store/contentSlice";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";

export default function Home() {
  const dispatch = useAppDispatch(); 

  const { isHydrating } = useAppSelector((state) => state.auth);
  const { status, error } = useAppSelector((state) => state.content);

  useEffect(() => {
    if (isHydrating) return;     

    // Preload public articles & categories
    void dispatch(fetchInitialData());
  }, [dispatch, isHydrating]);

  if (isHydrating || status === "loading") {
    return (
      <div className="flex-1 flex items-center justify-center text-slate-500">
        Loading workspace feed...
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className="p-8 text-rose-400">
        <p>Failed to load articles: {error}</p>
      </div>
    );
  }

  return (
    <>
      
      
      {/* App Body Grid */}
      <div className="flex flex-1 b overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-hidden relative flex flex-col">
          <ArticleFeed />
          {/* <Workspace /> */}
        </main>
      </div>
    </>
  );
}
