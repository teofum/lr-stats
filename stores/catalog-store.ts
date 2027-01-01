import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Database } from "sql.js";
import { openCatalog } from "@/lib/catalog";
import createOPFSStorage, {
  type OPFSBinaryState,
} from "./storage/opfs-storage";

export type CatalogLoadStatus = "idle" | "loading" | "ready" | "error";

type CatalogMetadata = {
  fileName: string;
};

type PersistedCatalogState = OPFSBinaryState<CatalogMetadata>;

interface CatalogState {
  db: Database | null;
  fileName: string;
  catalogBytes: Uint8Array<ArrayBuffer> | null;
  status: CatalogLoadStatus;
  error: string | null;
  loadCatalog: (file: File) => Promise<void>;
  resetCatalog: () => void;
}

let activeLoadId = 0;

const initialState = {
  db: null as Database | null,
  fileName: "",
  catalogBytes: null as Uint8Array<ArrayBuffer> | null,
  status: "loading" as CatalogLoadStatus,
  error: null as string | null,
};

function catalogErrorMessage(err: unknown): string {
  return err instanceof Error
    ? err.message
    : "Something went wrong while reading the catalog.";
}

export const useCatalogStore = create<CatalogState>()(
  persist(
    (set, get) => ({
      ...initialState,

      loadCatalog: async (file) => {
        const loadId = ++activeLoadId;
        get().db?.close();

        const fileName = file.name;
        set({
          db: null,
          fileName,
          catalogBytes: null,
          status: "loading",
          error: null,
        });

        try {
          const bytes = new Uint8Array(await file.arrayBuffer());
          if (loadId !== activeLoadId) {
            return;
          }
          const db = await openCatalog(bytes);
          if (loadId !== activeLoadId) {
            db.close();
            return;
          }
          await Promise.resolve(
            set({ db, fileName, catalogBytes: bytes, status: "ready" }),
          );
          if (loadId !== activeLoadId) {
            return;
          }
          set({ catalogBytes: null });
        } catch (err) {
          if (loadId !== activeLoadId) {
            return;
          }
          set({
            db: null,
            status: "error",
            error: catalogErrorMessage(err),
          });
        }
      },

      resetCatalog: () => {
        activeLoadId += 1;
        get().db?.close();
        set({ ...initialState, status: "idle" });
      },
    }),
    {
      name: "lr-stats-catalog",
      storage: createOPFSStorage<CatalogMetadata>({ rootPath: "lr-stats" }),
      skipHydration: true,
      partialize: (state): PersistedCatalogState => ({
        metadata: { fileName: state.fileName },
        data:
          state.catalogBytes ??
          (state.status === "ready" ? undefined : null),
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as
          | Partial<PersistedCatalogState>
          | undefined;
        const fileName = persisted?.metadata?.fileName;
        const bytes = persisted?.data;
        if (typeof fileName !== "string" || !fileName || !bytes) {
          return currentState;
        }
        return {
          ...currentState,
          fileName,
          catalogBytes: bytes,
        };
      },
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.warn("Failed to restore catalog state:", error);
        }
        if (!state) {
          useCatalogStore.setState({
            status: error ? "error" : "idle",
            error: error ? catalogErrorMessage(error) : null,
          });
          return;
        }
        if (state.catalogBytes && state.fileName) {
          void restoreCatalog(state.catalogBytes, state.fileName);
        } else if (useCatalogStore.getState().status === "loading") {
          useCatalogStore.setState({ status: "idle" });
        }
      },
    },
  ),
);

let hydrationPromise: Promise<void> | null = null;

export function hydrateCatalogStore(): Promise<void> {
  if (!hydrationPromise) {
    hydrationPromise = useCatalogStore.persist.rehydrate();
  }
  return hydrationPromise;
}

async function restoreCatalog(
  bytes: Uint8Array<ArrayBuffer>,
  fileName: string,
): Promise<void> {
  const loadId = ++activeLoadId;
  if (useCatalogStore.getState().fileName !== fileName) {
    useCatalogStore.setState({ fileName, catalogBytes: bytes });
  }

  try {
    const db = await openCatalog(bytes);
    if (loadId !== activeLoadId) {
      db.close();
      return;
    }
    useCatalogStore.setState({
      db,
      catalogBytes: null,
      status: "ready",
    });
  } catch (err) {
    if (loadId !== activeLoadId) {
      return;
    }
    useCatalogStore.setState({
      db: null,
      catalogBytes: null,
      status: "error",
      error: catalogErrorMessage(err),
    });
  }
}
