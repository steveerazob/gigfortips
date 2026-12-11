import { container } from "@/composition/container";
import { queryOptions } from "@tanstack/react-query";
import { unwrap } from "./resultError";

export const profileKeys = {
  all: ["profiles"] as const,
  mine: () => ["profiles", "me"] as const,
  detail: (userId: string) => ["profiles", "user", userId] as const,
};

export function myProfileQuery() {
  return queryOptions({
    queryKey: profileKeys.mine(),
    queryFn: async ({ signal }) =>
      unwrap(await container.profiles.getMine(signal)),
    staleTime: 0,
  });
}

export function profileQuery(userId: string) {
  return queryOptions({
    queryKey: profileKeys.detail(userId),
    queryFn: async ({ signal }) =>
      unwrap(await container.profiles.get(userId, signal)),
    staleTime: 60_000,
  });
}
