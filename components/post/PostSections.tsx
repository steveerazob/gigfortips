import { CategoryGrid } from "@/components/CategoryGrid";
import { FieldError, SectionTitle } from "@/components/post/FormParts";
import { PriceCard } from "@/components/post/PriceCard";
import { TipSuggestion } from "@/components/post/TipSuggestion";
import type { usePostGigViewModel } from "@/presentation/viewmodels/usePostGigViewModel";
import { spacing } from "@/ui/theme";
import { StyleSheet, View } from "react-native";

type PostGigViewModel = ReturnType<typeof usePostGigViewModel>;

// Secciones 2 y 3 del formulario de "Post a gig". Cada una muestra su error
// debajo de su propio campo, y la de precio, la propina sugerida.

export function CategorySection({ vm }: { vm: PostGigViewModel }) {
  return (
    <View style={styles.section}>
      <SectionTitle title="Category" />
      <CategoryGrid
        categories={vm.categories}
        selected={vm.draft.category || null}
        onSelect={vm.setCategory}
      />
      {vm.fieldErrors.category ? (
        <FieldError text={vm.fieldErrors.category} />
      ) : null}
    </View>
  );
}

// El precio es el protagonista del formulario.
export function PriceSection({
  vm,
  focused,
  onFocusChange,
}: {
  vm: PostGigViewModel;
  focused: boolean;
  onFocusChange: (focused: boolean) => void;
}) {
  return (
    <View style={styles.section}>
      <SectionTitle title="Your price" />
      <PriceCard
        price={vm.draft.price}
        amountLabel={vm.amountLabel}
        priceCents={vm.priceCents}
        priceValid={vm.priceValid}
        canDecrease={vm.canDecrease}
        canIncrease={vm.canIncrease}
        error={vm.fieldErrors.price}
        focused={focused}
        onChangePrice={vm.setPrice}
        onStep={vm.stepPrice}
        onChoose={vm.choosePrice}
        onFocus={() => onFocusChange(true)}
        onBlur={() => onFocusChange(false)}
      />
      {vm.tipSuggestion ? (
        <TipSuggestion
          suggestion={vm.tipSuggestion}
          onUse={vm.applySuggestedTip}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
});
