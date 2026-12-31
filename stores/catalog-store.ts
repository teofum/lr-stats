import { create } from "zustand";
import type { Database } from "sql.js";
import { loadCatalogFromFile } from "@/lib/catalog";

export type CatalogLoadStatus = "idle" | "loading" | "ready" | "error";

interface CatalogState {
  db: Database | null;
  fileName: string;
  status: CatalogLoadStatus;
  error: string | null;
  loadCatalog: (file: File) => Promise<void>;
  resetCatalog: () => void;
}

let activeLoadId = 0;

const initialState = {
  db: null as Database | null,
  fileName: "",
  status: "idle" as CatalogLoadStatus,
  error: null as string | null,
};

export const useCatalogStore = create<CatalogState>()((set, get) => ({
  ...initialState,

  loadCatalog: async (file) => {
    const loadId = ++activeLoadId;
    get().db?.close();

    set({
      db: null,
      fileName: file.name,
      status: "loading",
      error: null,
    });

    try {
      const db = await loadCatalogFromFile(file);
      if (loadId !== activeLoadId) {
        db.close();
        return;
      }
      set({ db, status: "ready" });
    } catch (err) {
      if (loadId !== activeLoadId) {
        return;
      }
      set({
        db: null,
        status: "error",
        error:
          err instanceof Error
            ? err.message
            : "Something went wrong while reading the catalog.",
      });
    }
  },

  resetCatalog: () => {
    activeLoadId += 1;
    get().db?.close();
    set({ ...initialState });
  },
}));
