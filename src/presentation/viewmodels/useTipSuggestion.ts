import type { GigCategory, TipGuide } from "@/domain/entities/Gig";
import { tipGuideQuery } from "@/presentation/query/gigQueries";
import { formatMoney } from "@/ui/format";
import { useQuery } from "@tanstack/react-query";
import { useCallback } from "react";

const NO_TIP_GUIDE: TipGuide[] = [];

export type TipSuggestion = {
  text: string;
  typicalDollars: number;
  applied: boolean;
};

type Params = {
  categoryId: string;
  categories: GigCategory[];
  priceCents: number | null;
  onUsePrice: (dollars: number) => void;
};

export function useTipSuggestion({
  categoryId,
  categories,
  priceCents,
  onUsePrice,
}: Params) {
  const guide = useQuery(tipGuideQuery()).data ?? NO_TIP_GUIDE;

  const entry = categoryId
    ? (guide.find((item) => item.category === categoryId) ?? null)
    : null;
  const label =
    categories.find((c) => c.id === categoryId)?.label ?? "this category";

  const suggestion: TipSuggestion | null = entry
    ? {
        text:
          entry.lowCents === entry.highCents
            ? `Students usually tip ${formatMoney(entry.typicalCents)} for ${label}.`
            : `Students usually tip ${formatMoney(entry.lowCents)}–${formatMoney(entry.highCents)} for ${label}.`,
        typicalDollars: Math.round(entry.typicalCents / 100),
        applied: priceCents === entry.typicalCents,
      }
    : null;

  const apply = useCallback(() => {
    if (entry) onUsePrice(Math.round(entry.typicalCents / 100));
  }, [entry, onUsePrice]);

  return { suggestion, apply };
}
