import { brand, fonts, radius, spacing, typography } from "@/ui/theme";
import { StyleSheet } from "react-native";

export const formStyles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
    gap: spacing.xxl + spacing.lg,
  },
  header: {
    alignItems: "center",
    gap: spacing.md,
  },
  divider: {
    width: 40,
    height: 2,
    borderRadius: 1,
    backgroundColor: brand.gold,
  },
  tagline: {
    fontFamily: fonts.displayItalic,
    fontSize: 17,
    lineHeight: 24,
    color: brand.goldBright,
    textAlign: "center",
    letterSpacing: 0.2,
  },
  form: {
    gap: spacing.md,
  },
  banner: {
    backgroundColor: brand.navyRaised,
    borderLeftWidth: 3,
    borderLeftColor: brand.goldBright,
    borderRadius: radius.button,
    padding: spacing.md,
  },
  bannerText: {
    ...typography.body,
    color: brand.ivory,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  footerLine: {
    flex: 1,
    height: 1,
    backgroundColor: brand.line,
  },
  footerLinkRow: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  footerText: {
    ...typography.body,
    color: brand.mist,
  },
  footerLink: {
    ...typography.body,
    fontFamily: fonts.semibold,
    color: brand.goldBright,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.chip,
    borderWidth: 1,
    borderColor: brand.line,
  },
  chipText: {
    ...typography.caption,
    color: brand.mist,
  },
});
