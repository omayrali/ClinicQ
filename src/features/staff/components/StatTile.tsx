import { Text } from "@/components/ui/text";
import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { View } from "react-native";

type StatTileProps = {
  label: string;
  value: number;
  icon: ComponentProps<typeof Ionicons>["name"];
  color: string;
};

export function StatTile({ label, value, icon, color }: StatTileProps) {
  return (
    <View className="flex-1 gap-md rounded-xl border border-border bg-surface p-md">
      <View
        className="h-10 w-10 items-center justify-center rounded-md"
        style={{ backgroundColor: `${color}18` }}
      >
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <View>
        <Text className="font-inter-bold text-3xl">{value.toLocaleString()}</Text>
        <Text className="text-sm text-muted">{label}</Text>
      </View>
    </View>
  );
}
