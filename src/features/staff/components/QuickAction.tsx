import { Text } from "@/components/ui/text";
import { colors } from "@/theme/tokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { Pressable, View } from "react-native";

type QuickActionProps = {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

export function QuickAction({ icon, label, onPress, disabled }: QuickActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      className="flex-1 items-center gap-sm rounded-xl border border-border bg-surface py-md active:opacity-70"
    >
      <View className="h-12 w-12 items-center justify-center rounded-full bg-accent">
        <Ionicons name={icon} size={24} color={colors.primary} />
      </View>
      <Text className="text-md font-inter-medium">{label}</Text>
    </Pressable>
  );
}
