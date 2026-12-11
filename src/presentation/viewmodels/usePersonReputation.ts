import { profileQuery } from "@/presentation/query/profileQueries";
import { reputationLabel } from "@/ui/format";
import { useQuery } from "@tanstack/react-query";

export function usePersonReputation(userId: string | null): {
  label: string | null;
  topHelper: boolean;
} {
  const query = useQuery({
    ...profileQuery(userId ?? ""),
    enabled: userId !== null,
  });
  const profile = query.data;
  if (!profile) return { label: null, topHelper: false };
  return {
    label: reputationLabel(profile.reputation, profile.stats.gigsDone),
    topHelper: profile.reputation.topHelper,
  };
}
