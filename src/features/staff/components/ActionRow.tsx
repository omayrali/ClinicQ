import { Text } from "@/components/ui/text";
import { colors } from "@/theme/tokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { Pressable, View } from "react-native";

type ActionRowProps = {
  icon: ComponentProps<typeof Ionicons>["name"];
  title: string;
  hint: string;
  onPress: () => void;
  disabled?: boolean;
};

export function ActionRow({ icon, title, hint, onPress, disabled }: ActionRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      className="flex-row items-center gap-md rounded-xl border border-border bg-surface p-md active:opacity-70"
    >
      <View className="h-11 w-11 items-center justify-center rounded-md bg-accent">
        <Ionicons name={icon} size={22} color={colors.primary} />
      </View>
      <View className="flex-1">
        <Text className="font-inter-semibold text-lg">{title}</Text>
        <Text className="text-sm text-muted">{hint}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.muted} />
    </Pressable>
  );
}
