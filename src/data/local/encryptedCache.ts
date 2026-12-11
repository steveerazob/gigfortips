import { open, seal } from "./cacheCrypto";
import { getLocalDb } from "./database";

type SealedRow = { nonce: Uint8Array; ciphertext: Uint8Array };

export const encryptedCache = {
  async write(name: string, value: string): Promise<number> {
    const { nonce, ciphertext } = await seal(value);
    await getLocalDb().runAsync(
      `INSERT INTO encrypted_cache (name, nonce, ciphertext, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(name) DO UPDATE SET
         nonce = excluded.nonce,
         ciphertext = excluded.ciphertext,
         updated_at = excluded.updated_at`,
      [name, nonce, ciphertext, new Date().toISOString()],
    );
    return ciphertext.length;
  },

  async read(name: string): Promise<string | null> {
    const row = await getLocalDb().getFirstAsync<SealedRow>(
      "SELECT nonce, ciphertext FROM encrypted_cache WHERE name = ?",
      [name],
    );
    if (!row) return null;

    const plaintext = await open({
      nonce: new Uint8Array(row.nonce),
      ciphertext: new Uint8Array(row.ciphertext),
    });
    if (plaintext === null) {
      await this.remove(name);
      return null;
    }
    return plaintext;
  },

  async remove(name: string): Promise<void> {
    await getLocalDb().runAsync("DELETE FROM encrypted_cache WHERE name = ?", [
      name,
    ]);
  },

  async clearAll(): Promise<void> {
    await getLocalDb().runAsync("DELETE FROM encrypted_cache");
  },
};
