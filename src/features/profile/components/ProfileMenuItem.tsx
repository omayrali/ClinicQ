import { Text } from "@/components/ui/text";
import { colors } from "@/theme/tokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { Pressable, View } from "react-native";

type ProfileMenuItemProps = {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  onPress: () => void;
};

export function ProfileMenuItem({
  icon,
  label,
  onPress,
}: ProfileMenuItemProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="flex-row items-center gap-md rounded-xl border border-border bg-surface p-md active:opacity-70"
    >
      <View className="h-11 w-11 items-center justify-center rounded-md bg-accent">
        <Ionicons name={icon} size={22} color={colors.primary} />
      </View>
      <Text className="flex-1 font-inter-medium text-lg">{label}</Text>
      <Ionicons name="chevron-forward" size={20} color={colors.muted} />
    </Pressable>
  );
}
