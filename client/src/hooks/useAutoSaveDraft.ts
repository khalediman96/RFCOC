"use client";

import { useEffect } from "react";

export function useAutoSaveDraft(save: () => void | Promise<void>) {
  useEffect(() => {
    const onBeforeUnload = () => {
      void save();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      void save();
    };
  }, [save]);
}