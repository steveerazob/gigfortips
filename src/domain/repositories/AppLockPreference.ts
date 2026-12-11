export interface AppLockPreference {
  isEnabled(userId: string): Promise<boolean>;
  setEnabled(userId: string, enabled: boolean): Promise<void>;
  clear(): Promise<void>;
}
