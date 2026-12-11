import { profileQuery } from "@/presentation/query/profileQueries";
import { useQuery } from "@tanstack/react-query";

export function usePersonMajor(userId: string | null): string | null {
  const query = useQuery({
    ...profileQuery(userId ?? ""),
    enabled: userId !== null,
  });
  return query.data?.major ?? null;
}
