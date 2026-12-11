import type { ProfileDetails, PublicProfile } from "@/domain/entities/Profile";
import type { ProfileError } from "@/domain/errors/ProfileError";
import type { Result } from "@/domain/result";

export interface ProfileRepository {
  getById(
    userId: string,
    signal?: AbortSignal,
  ): Promise<Result<PublicProfile, ProfileError>>;
  getMine(signal?: AbortSignal): Promise<Result<PublicProfile, ProfileError>>;
  updateMine(
    details: ProfileDetails,
  ): Promise<Result<PublicProfile, ProfileError>>;
}
