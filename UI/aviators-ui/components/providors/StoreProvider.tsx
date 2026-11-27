"use client";

import React, { useEffect, useRef } from "react";
import { Provider } from "react-redux";
import { store } from "../../lib/store";
import { WorkspaceProvider } from "@/context/WorkspaceContext";
import { refreshSession } from "@/features/auth";

export default function StoreProvider({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const refreshStarted = useRef(false);

  useEffect(() => {
    if (!refreshStarted.current) {
      refreshStarted.current = true;
      void store.dispatch(refreshSession());
    }
  }, []);

  return (
    <Provider store={store}>
      <WorkspaceProvider>{children}</WorkspaceProvider>
    </Provider>
  );
}
