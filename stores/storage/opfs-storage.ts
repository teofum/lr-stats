import type { PersistStorage, StorageValue } from "zustand/middleware";

export type OPFSBinaryState<TMetadata> = {
  metadata: TMetadata;
  /**
   * Binary payload. `null` clears the persisted entry, `undefined` updates
   * metadata while keeping the existing payload, and a `Uint8Array` writes it.
   */
  data: Uint8Array<ArrayBuffer> | null | undefined;
};

type OPFSStorageOptions = {
  rootPath: string;
};

type StoredMetadata<TMetadata> = {
  version: number;
  metadata: TMetadata;
};

function isNotFoundError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    error.name === "NotFoundError"
  );
}

async function removeFileIfPresent(
  directory: FileSystemDirectoryHandle,
  name: string,
): Promise<void> {
  try {
    await directory.removeEntry(name);
  } catch (error) {
    if (!isNotFoundError(error)) {
      throw error;
    }
  }
}

async function readFileIfPresent(
  directory: FileSystemDirectoryHandle,
  name: string,
): Promise<File | null> {
  try {
    const handle = await directory.getFileHandle(name);
    return await handle.getFile();
  } catch (error) {
    if (isNotFoundError(error)) {
      return null;
    }
    throw error;
  }
}

async function writeFile(
  directory: FileSystemDirectoryHandle,
  name: string,
  data: Uint8Array<ArrayBuffer>,
): Promise<void> {
  const handle = await directory.getFileHandle(name, { create: true });
  const writer = await handle.createWritable();
  try {
    await writer.truncate(data.byteLength);
    await writer.write({ type: "write", data, position: 0 });
    await writer.close();
  } catch (error) {
    await writer.abort().catch(() => undefined);
    throw error;
  }
}

/**
 * Zustand persist storage backed by the Origin Private File System.
 *
 * The JSON metadata lives in a small OPFS file and the binary payload is stored
 * alongside it, so large catalog files never touch localStorage. Operations are
 * serialized per storage instance to avoid interleaving writes/removals.
 */
export default function createOPFSStorage<TMetadata>(
  options: OPFSStorageOptions,
): PersistStorage<OPFSBinaryState<TMetadata>> {
  const normalizedPath = options.rootPath
    .split("/")
    .filter((segment) => segment !== "");

  let queue: Promise<unknown> = Promise.resolve();

  function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const result = queue.then(task, task);
    queue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  async function getStorageDirectory(): Promise<FileSystemDirectoryHandle> {
    const opfsRoot = await navigator.storage.getDirectory();
    let directory = opfsRoot;
    for (const segment of normalizedPath) {
      directory = await directory.getDirectoryHandle(segment, { create: true });
    }
    return directory;
  }

  function metadataFileName(storeName: string): string {
    return `${storeName}.meta.json`;
  }

  function dataFileName(storeName: string): string {
    return `${storeName}.data`;
  }

  function isAvailable(): boolean {
    return (
      typeof navigator !== "undefined" &&
      typeof navigator.storage?.getDirectory === "function"
    );
  }

  return {
    getItem: (name) =>
      enqueue(
        async (): Promise<StorageValue<OPFSBinaryState<TMetadata>> | null> => {
          if (!isAvailable()) {
            return null;
          }

          try {
            const directory = await getStorageDirectory();
            const metaFile = await readFileIfPresent(
              directory,
              metadataFileName(name),
            );
            if (!metaFile) {
              return null;
            }

            const stored = JSON.parse(
              await metaFile.text(),
            ) as StoredMetadata<TMetadata>;
            const dataFile = await readFileIfPresent(
              directory,
              dataFileName(name),
            );
            if (!dataFile) {
              return null;
            }

            const data = new Uint8Array(await dataFile.arrayBuffer());
            return {
              state: { metadata: stored.metadata, data },
              version: stored.version,
            };
          } catch (error) {
            console.warn(`Failed to read ${name} from OPFS:`, error);
            return null;
          }
        },
      ),

    setItem: (name, value) =>
      enqueue(async () => {
        if (!isAvailable()) {
          return;
        }

        const { state, version = 0 } = value;

        try {
          const directory = await getStorageDirectory();

          if (state.data === null) {
            await removeFileIfPresent(directory, dataFileName(name));
            await removeFileIfPresent(directory, metadataFileName(name));
            return;
          }

          if (state.data !== undefined) {
            await writeFile(directory, dataFileName(name), state.data);
          }

          const stored: StoredMetadata<TMetadata> = {
            version,
            metadata: state.metadata,
          };
          await writeFile(
            directory,
            metadataFileName(name),
            new TextEncoder().encode(
              JSON.stringify(stored),
            ) as Uint8Array<ArrayBuffer>,
          );
        } catch (error) {
          console.warn(`Failed to save ${name} to OPFS:`, error);
        }
      }),

    removeItem: (name) =>
      enqueue(async () => {
        if (!isAvailable()) {
          return;
        }

        try {
          const directory = await getStorageDirectory();
          await removeFileIfPresent(directory, dataFileName(name));
          await removeFileIfPresent(directory, metadataFileName(name));
        } catch (error) {
          console.warn(`Failed to delete ${name} from OPFS:`, error);
        }
      }),
  } satisfies PersistStorage<OPFSBinaryState<TMetadata>>;
}
