export const brand = {
  navyDeep: "#0B1A33",
  navy: "#16305C",
  navyRaised: "#132A4F",
  navyAbyss: "#060F1F",
  line: "#2C4878",
  gold: "#C9A54C",
  goldBright: "#E3C77A",
  ivory: "#F7F3EA",
  mist: "#A9B7D0",
  placeholder: "#7D8CAB",
  coral: "#FF8A80",
  softWhite: "rgba(255, 255, 255, 0.82)",
  coralSoft: "#FFD7D2",
  scrimLight: "rgba(11,26,51,0.55)",
  scrimStrong: "rgba(11,26,51,0.88)",
  rippleOnGold: "rgba(11,26,51,0.18)",
  rippleOnNavy: "rgba(255,255,255,0.24)",
  goldInk: "#6E5418",
} as const;

export const colors = {
  primary: brand.navy,
  primarySoft: "#E6EBF4",
  accent: brand.gold,
  accentSoft: "#F4ECD6",
  money: "#1F7A4D",
  moneySoft: "#E3F2EA",
  alert: "#B7791F",
  alertSoft: "#FBF1DC",
  danger: "#C0392B",
  dangerRipple: "rgba(180, 35, 24, 0.12)",
  text: "#0F1C33",
  textBody: "#26324A",
  textSecondary: "#4A5468",
  textMuted: "#5B6780",
  textFaint: "#7A8394",
  border: "#E3DED2",
  surface: "#FFFFFF",
  background: "#FFFFFF",
  warm: "#F6F3EC",
  warmInk: "#3D3424",
  soft: "#F1F2F5",
  skeleton: "#ECE8DF",
} as const;

export const gradients = {
  gold: [brand.goldBright, brand.gold],
} as const;

export const shadows = {
  card: {
    shadowColor: "#0F1C33",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  float: {
    shadowColor: "#0F1C33",
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
} as const;

export const fonts = {
  display: "PlayfairDisplay_600SemiBold",
  displayItalic: "PlayfairDisplay_600SemiBold_Italic",
  regular: "Manrope_400Regular",
  medium: "Manrope_500Medium",
  semibold: "Manrope_600SemiBold",
  bold: "Manrope_700Bold",
} as const;

export const typography = {
  title: {
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.5,
  },
  heading: { fontFamily: fonts.semibold, fontSize: 20, lineHeight: 26 },
  subheading: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  caption: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = { card: 16, button: 14, chip: 999 } as const;

export const motion = { fast: 150, normal: 250 } as const;

export const minTouchSize = 44;

export const maxWidths = { form: 560, page: 640 } as const;
