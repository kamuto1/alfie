import { createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { getSupabaseAdmin } from "./supabase-admin";
import { seedAddOns, seedGallery, seedPackages, seedStudioSettings } from "./seed";
import type { StudioSettings, StudioStore } from "./types";

const dataDirectory = path.join(process.cwd(), "studio-data");
const storePath = path.join(dataDirectory, "studio.json");
const setupTokenPath = path.join(dataDirectory, "admin-setup-code.txt");

type StoreRuntime = typeof globalThis & {
  __alfieStoreReady?: Promise<void>;
  __alfieStoreWriteQueue?: Promise<void>;
};

const runtime = globalThis as StoreRuntime;
const cloudStoreId = "main";
const cloudUploadBucket = "studio-gallery";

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
      addOns: seedAddOns,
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

function createInitialStore() {
  const setupToken = randomBytes(24).toString("base64url");
  return {
    setupToken,
    store: {
      gallery: seedGallery,
      packages: seedPackages,
      addOns: seedAddOns,
      bookings: [],
      settings: structuredClone(seedStudioSettings),
      admin: null,
      setupTokenHash: hashToken(setupToken),
      sessionSecret: randomBytes(48).toString("base64url"),
    } satisfies StudioStore,
  };
}

async function readCloudRecord() {
  const { data, error } = await getSupabaseAdmin()
    .from("studio_app_state")
    .select("payload, version")
    .eq("id", cloudStoreId)
    .maybeSingle();
  if (error) throw new Error(`Could not read Alfie studio data from Supabase: ${error.message}`);
  return data as { payload: StudioStore; version: number } | null;
}

async function ensureCloudStore() {
  const current = await readCloudRecord();
  if (current) return;

  const { store, setupToken } = createInitialStore();
  const { error } = await getSupabaseAdmin()
    .from("studio_app_state")
    .insert({ id: cloudStoreId, payload: store, version: 1 });

  if (error && error.code !== "23505") {
    throw new Error(`Could not initialize Alfie studio data in Supabase: ${error.message}`);
  }

  if (!error) console.info(`PIX BY CRAFT admin setup code: ${setupToken}`);
}

async function updateCloudStore<T>(update: (store: StudioStore) => T | Promise<T>) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const record = await readCloudRecord();
    if (!record) {
      await ensureCloudStore();
      continue;
    }

    const store = structuredClone(record.payload);
    const result = await update(store);
    const { data, error } = await getSupabaseAdmin().rpc("compare_and_swap_studio_state", {
      p_expected_version: record.version,
      p_payload: store,
    });
    if (error) throw new Error(`Could not save Alfie studio data to Supabase: ${error.message}`);
    if (data !== null) return result;
  }

  throw new Error("Alfie studio data changed repeatedly. Retry the request.");
}

export async function initializeStudioStore() {
  if (process.env.VERCEL) {
    runtime.__alfieStoreReady ??= ensureCloudStore();
    await runtime.__alfieStoreReady;
    return;
  }
  runtime.__alfieStoreReady ??= ensureStore();
  await runtime.__alfieStoreReady;
}

export async function readStudioStore(): Promise<StudioStore> {
  await initializeStudioStore();
  let store: StudioStore;
  if (process.env.VERCEL) {
    const record = await readCloudRecord();
    if (!record) throw new Error("Alfie studio data is not initialized in Supabase.");
    store = record.payload;
  } else {
    store = JSON.parse(await readFile(storePath, "utf8")) as StudioStore;
  }

  const storedSettings = store.settings as Partial<StudioSettings> | undefined;
  return {
    ...store,
    addOns: Array.isArray(store.addOns) ? store.addOns : seedAddOns,
    settings: {
      profile: { ...seedStudioSettings.profile, ...(storedSettings?.profile ?? {}) },
      bookingAvailability: {
        ...seedStudioSettings.bookingAvailability,
        ...(storedSettings?.bookingAvailability ?? {}),
      },
    },
  };
}

export async function updateStudioStore<T>(
  update: (store: StudioStore) => T | Promise<T>,
): Promise<T> {
  await initializeStudioStore();
  if (process.env.VERCEL) return updateCloudStore(update);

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
  if (process.env.VERCEL) return;
  try {
    await unlink(setupTokenPath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}

export function getStudioUploadBucket() {
  return cloudUploadBucket;
}

export function tokenHash(token: string) {
  return hashToken(token);
}
