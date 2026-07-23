"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

type PreviewToolbarContextValue = {
  actions: React.ReactNode;
  setActions: (node: React.ReactNode) => void;
};

const PreviewToolbarContext = createContext<PreviewToolbarContextValue | null>(null);

export function PreviewToolbarProvider({ children }: { children: React.ReactNode }) {
  const [actions, setActionsState] = useState<React.ReactNode>(null);
  const setActions = useCallback((node: React.ReactNode) => {
    setActionsState(node);
  }, []);

  const value = useMemo(() => ({ actions, setActions }), [actions, setActions]);

  return (
    <PreviewToolbarContext.Provider value={value}>{children}</PreviewToolbarContext.Provider>
  );
}

export function usePreviewToolbar() {
  const ctx = useContext(PreviewToolbarContext);
  if (!ctx) throw new Error("usePreviewToolbar must be used within PreviewToolbarProvider");
  return ctx;
}
