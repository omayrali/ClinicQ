import { Text } from "@/components/ui/text";
import { colors } from "@/theme/tokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { View } from "react-native";

type DoctorStatProps = {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  value: string;
};

export function DoctorStat({ icon, label, value }: DoctorStatProps) {
  return (
    <View className="flex-1 items-center gap-xs rounded-sm border border-border bg-surface py-md">
      <View className="h-10 w-10 items-center justify-center rounded-full bg-accent">
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <Text className="font-inter-semibold text-md">{value}</Text>
      <Text className="text-sm text-muted">{label}</Text>
    </View>
  );
}
