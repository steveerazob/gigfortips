import { colors, fonts, radius, spacing } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { StyleSheet, View, type ColorValue } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type IconName = ComponentProps<typeof Ionicons>["name"];

const INDICATOR_WIDTH = 56;
const INDICATOR_HEIGHT = 30;
const LABEL_HEIGHT = 16;
const BAR_CONTENT_HEIGHT =
  spacing.sm + INDICATOR_HEIGHT + LABEL_HEIGHT + spacing.sm;

function TabIcon({
  focused,
  color,
  activeIcon,
  inactiveIcon,
}: {
  focused: boolean;
  color: ColorValue;
  activeIcon: IconName;
  inactiveIcon: IconName;
}) {
  return (
    <View style={[styles.indicator, focused && styles.indicatorActive]}>
      <Ionicons
        name={focused ? activeIcon : inactiveIcon}
        size={22}
        color={color}
      />
    </View>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: [
          styles.bar,
          {
            height: BAR_CONTENT_HEIGHT + insets.bottom,
            paddingBottom: insets.bottom + spacing.sm,
          },
        ],
        tabBarIconStyle: styles.iconSlot,
        tabBarLabelStyle: styles.label,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              focused={focused}
              color={color}
              activeIcon="home"
              inactiveIcon="home-outline"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="my-gigs"
        options={{
          title: "My Gigs",
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              focused={focused}
              color={color}
              activeIcon="briefcase"
              inactiveIcon="briefcase-outline"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              focused={focused}
              color={color}
              activeIcon="person"
              inactiveIcon="person-outline"
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    elevation: 0,
    shadowOpacity: 0,
    paddingTop: spacing.sm,
  },
  iconSlot: {
    width: INDICATOR_WIDTH,
    height: INDICATOR_HEIGHT,
  },
  indicator: {
    width: INDICATOR_WIDTH,
    height: INDICATOR_HEIGHT,
    borderRadius: radius.chip,
    alignItems: "center",
    justifyContent: "center",
  },
  indicatorActive: {
    backgroundColor: colors.primarySoft,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: LABEL_HEIGHT,
    marginTop: 2,
  },
});
