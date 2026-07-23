"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

/**
 * Shared image context — allows the QuickToolsHub to persist a
 * user-uploaded file across tool switches so ImageDropzone can
 * auto-load it without re-uploading.
 */
interface SharedImageContextValue {
  sharedFile: File | null;
  setSharedFile: (file: File | null) => void;
}

const SharedImageContext = createContext<SharedImageContextValue>({
  sharedFile: null,
  setSharedFile: () => {},
});

export function SharedImageProvider({ children }: { children: ReactNode }) {
  const [sharedFile, setSharedFile] = useState<File | null>(null);
  return (
    <SharedImageContext.Provider value={{ sharedFile, setSharedFile }}>
      {children}
    </SharedImageContext.Provider>
  );
}

export function useSharedImage() {
  return useContext(SharedImageContext);
}
