import { createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { seedGallery, seedPackages, seedStudioSettings } from "./seed";
import type { StudioSettings, StudioStore } from "./types";

const dataDirectory = path.join(process.cwd(), "studio-data");
const storePath = path.join(dataDirectory, "studio.json");
const setupTokenPath = path.join(dataDirectory, "admin-setup-code.txt");

type StoreRuntime = typeof globalThis & {
  __alfieStoreReady?: Promise<void>;
  __alfieStoreWriteQueue?: Promise<void>;
};

const runtime = globalThis as StoreRuntime;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

async function writeStore(store: StudioStore) {
  const temporaryPath = `${storePath}.${process.pid}.${randomBytes(6).toString("hex")}.tmp`;
  await writeFile(temporaryPath, JSON.stringify(store, null, 2), { mode: 0o600 });
  try {
    await rename(temporaryPath, storePath);
  } finally {
    await unlink(temporaryPath).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
    });
  }
}

async function ensureStore() {
  await mkdir(dataDirectory, { recursive: true });

  let store: StudioStore;
  try {
    store = JSON.parse(await readFile(storePath, "utf8")) as StudioStore;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;

    const setupToken = randomBytes(24).toString("base64url");
    store = {
      gallery: seedGallery,
      packages: seedPackages,
      bookings: [],
      settings: structuredClone(seedStudioSettings),
      admin: null,
      setupTokenHash: hashToken(setupToken),
      sessionSecret: randomBytes(48).toString("base64url"),
    };
    await writeStore(store);
    await writeFile(setupTokenPath, setupToken, { mode: 0o600 });
    console.info(`PIX BY CRAFT admin setup code: ${setupToken}`);
  }

  if (!store.admin) {
    try {
      const setupToken = await readFile(setupTokenPath, "utf8");
      console.info(`PIX BY CRAFT admin setup code: ${setupToken}`);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      const setupToken = randomBytes(24).toString("base64url");
      store.setupTokenHash = hashToken(setupToken);
      await writeStore(store);
      await writeFile(setupTokenPath, setupToken, { mode: 0o600 });
      console.info(`PIX BY CRAFT admin setup code: ${setupToken}`);
    }
  }

  if (!store.settings) {
    store.settings = structuredClone(seedStudioSettings);
    await writeStore(store);
  } else {
    const storedSettings = store.settings as Partial<StudioSettings>;
    const normalizedSettings: StudioSettings = {
      profile: { ...seedStudioSettings.profile, ...(storedSettings.profile ?? {}) },
      bookingAvailability: {
        ...seedStudioSettings.bookingAvailability,
        ...(storedSettings.bookingAvailability ?? {}),
      },
    };
    if (JSON.stringify(storedSettings) !== JSON.stringify(normalizedSettings)) {
      store.settings = normalizedSettings;
      await writeStore(store);
    }
  }
}

export async function initializeStudioStore() {
  runtime.__alfieStoreReady ??= ensureStore();
  await runtime.__alfieStoreReady;
}

export async function readStudioStore(): Promise<StudioStore> {
  await initializeStudioStore();
  return JSON.parse(await readFile(storePath, "utf8")) as StudioStore;
}

export async function updateStudioStore<T>(
  update: (store: StudioStore) => T | Promise<T>,
): Promise<T> {
  await initializeStudioStore();

  const operation = (runtime.__alfieStoreWriteQueue ?? Promise.resolve()).then(async () => {
    const store = JSON.parse(await readFile(storePath, "utf8")) as StudioStore;
    const result = await update(store);
    await writeStore(store);
    return result;
  });

  runtime.__alfieStoreWriteQueue = operation.then(
    () => undefined,
    () => undefined,
  );
  return operation;
}

export async function consumeSetupCode() {
  try {
    await unlink(setupTokenPath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}

export function tokenHash(token: string) {
  return hashToken(token);
}
