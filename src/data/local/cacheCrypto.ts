import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import nacl from "tweetnacl";

const KEY_NAME = "gigfortips.cache_key";
const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

const MAX_RANDOM_CHUNK = 1024;

nacl.setPRNG((target, length) => {
  let filled = 0;
  while (filled < length) {
    const chunk = Crypto.getRandomBytes(
      Math.min(MAX_RANDOM_CHUNK, length - filled),
    );
    target.set(chunk, filled);
    filled += chunk.length;
  }
});

const encoder = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;
const decoder = typeof TextDecoder !== "undefined" ? new TextDecoder() : null;

export function isCacheCryptoAvailable(): boolean {
  return encoder !== null && decoder !== null;
}

function toHex(bytes: Uint8Array): string {
  let hex = "";
  for (const byte of bytes) hex += byte.toString(16).padStart(2, "0");
  return hex;
}

function fromHex(hex: string): Uint8Array | null {
  if (hex.length % 2 !== 0 || !/^[0-9a-f]*$/.test(hex)) return null;
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(hex.slice(i * 2, i + 2), 16);
  }
  return bytes;
}

let cachedKey: Uint8Array | null = null;

async function loadOrCreateKey(): Promise<Uint8Array> {
  if (cachedKey) return cachedKey;

  const stored = await SecureStore.getItemAsync(KEY_NAME, OPTIONS);
  const parsed = stored ? fromHex(stored) : null;

  if (parsed && parsed.length === nacl.secretbox.keyLength) {
    cachedKey = parsed;
    return parsed;
  }

  const fresh = Crypto.getRandomBytes(nacl.secretbox.keyLength);
  await SecureStore.setItemAsync(KEY_NAME, toHex(fresh), OPTIONS);
  cachedKey = fresh;
  return fresh;
}

export async function destroyCacheKey(): Promise<void> {
  cachedKey = null;
  try {
    await SecureStore.deleteItemAsync(KEY_NAME, OPTIONS);
  } catch {}
}

export type Sealed = { nonce: Uint8Array; ciphertext: Uint8Array };

export async function seal(plaintext: string): Promise<Sealed> {
  if (!encoder) throw new Error("Cache encryption is not available");
  const key = await loadOrCreateKey();
  const nonce = nacl.randomBytes(nacl.secretbox.nonceLength);
  const ciphertext = nacl.secretbox(encoder.encode(plaintext), nonce, key);
  return { nonce, ciphertext };
}

export async function open(sealed: Sealed): Promise<string | null> {
  if (!decoder) return null;
  if (sealed.nonce.length !== nacl.secretbox.nonceLength) return null;

  const key = await loadOrCreateKey();
  const plaintext = nacl.secretbox.open(sealed.ciphertext, sealed.nonce, key);

  return plaintext ? decoder.decode(plaintext) : null;
}
