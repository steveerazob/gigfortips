import type { GigDraft } from "@/domain/rules/gigRules";

export interface GigDraftStore {
  load(userId: string): Promise<GigDraft | null>;
  save(userId: string, draft: GigDraft): Promise<void>;
  clear(): Promise<void>;
}
