import { StateMessage } from "@/components/StateMessage";
import { useShareGigViewModel } from "@/presentation/viewmodels/useShareGigViewModel";
import {
    brand,
    colors,
    fonts,
    radius,
    shadows,
    spacing,
    typography,
} from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback } from "react";
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const QR_MAX = 260;
const CARD_PADDING = spacing.xl;
const CONTENT_MAX_WIDTH = 480;

export default function ShareGigScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const vm = useShareGigViewModel(id);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const qrSize = Math.min(QR_MAX, width - spacing.xl * 2 - CARD_PADDING * 2);

  const close = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }, [router]);

  let body;
  switch (vm.state) {
    case "loading":
      body = <ActivityIndicator color={colors.primary} />;
      break;
    case "not_shareable":
      body = (
        <StateMessage
          icon="qr-code-outline"
          title="This gig can't be shared"
          body="Only your open gigs can be shared. Once a student accepts a gig, it's no longer available to others."
          actionLabel="Close"
          onAction={close}
        />
      );
      break;
    case "unavailable":
      body = (
        <StateMessage
          icon="cloud-offline-outline"
          title="Can't show this QR code"
          body="Open the gig again when you're connected."
          actionLabel="Close"
          onAction={close}
        />
      );
      break;
    case "ready":
      body = (
        <View style={styles.column}>
          <View style={styles.card}>
            <Text style={styles.caption}>SCAN TO OPEN THIS GIG</Text>
            <View
              accessible
              accessibilityRole="image"
              accessibilityLabel={`QR code for the gig ${vm.title}`}
            >
              <QRCode
                value={vm.link ?? ""}
                size={qrSize}
                color={brand.navy}
                backgroundColor={colors.surface}
                ecl="M"
              />
            </View>
            <Text style={styles.title} numberOfLines={2}>
              {vm.title}
            </Text>
            <Text style={styles.price}>{vm.price}</Text>
          </View>

          <View style={styles.tips}>
            <Tip
              icon="scan-outline"
              text="Students open GigForTips, tap Scan on Home and point at this code."
            />
            <Tip
              icon="print-outline"
              text="Take a screenshot to print it or post it on a campus board."
            />
            <Tip
              icon="lock-closed-outline"
              text="The code only links to this gig. It has no personal info."
            />
          </View>
        </View>
      );
      break;
  }

  return (
    <View
      style={[
        styles.screen,
        { paddingLeft: insets.left, paddingRight: insets.right },
      ]}
    >
      <StatusBar style="dark" />

      <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable
          onPress={close}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Close"
          style={styles.closeButton}
        >
          <Ionicons name="close" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle} accessibilityRole="header">
          Share gig
        </Text>
        <View style={styles.closeButtonSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.xl },
        ]}
      >
        {body}
      </ScrollView>
    </View>
  );
}

function Tip({
  icon,
  text,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  text: string;
}) {
  return (
    <View style={styles.tip}>
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text style={styles.tipText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  closeButtonSpacer: {
    width: 40,
  },
  topTitle: {
    ...typography.subheading,
    color: colors.text,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  column: {
    width: "100%",
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: "center",
    gap: spacing.xl,
  },
  card: {
    alignItems: "center",
    gap: spacing.md,
    padding: CARD_PADDING,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  caption: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    letterSpacing: 1,
    color: colors.textMuted,
  },
  title: {
    ...typography.subheading,
    color: colors.text,
    textAlign: "center",
  },
  price: {
    fontFamily: fonts.bold,
    fontSize: 24,
    color: colors.money,
  },
  tips: {
    gap: spacing.md,
  },
  tip: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  tipText: {
    ...typography.body,
    color: colors.textMuted,
    flex: 1,
  },
});
