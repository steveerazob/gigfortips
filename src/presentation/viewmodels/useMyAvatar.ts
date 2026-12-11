import type { AvatarChoice } from "@/domain/entities/Avatar";
import { myProfileQuery } from "@/presentation/query/profileQueries";
import { useQuery } from "@tanstack/react-query";

export function useMyAvatar(): AvatarChoice | null {
  const query = useQuery({ ...myProfileQuery(), staleTime: 5 * 60_000 });
  return query.data?.avatar ?? null;
}
