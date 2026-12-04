import { Text } from "@/components/ui/text";
import { colors } from "@/theme/tokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { Pressable, View } from "react-native";

type IconName = ComponentProps<typeof Ionicons>["name"];

const icons: Record<string, IconName> = {
  Cardiology: "heart-outline",
  Dermatology: "hand-left-outline",
  Pediatrics: "happy-outline",
  Orthopedics: "body-outline",
  Dentistry: "medkit-outline",
  ENT: "ear-outline",
};

type SpecialtyTileProps = {
  specialty: string;
  onPress: () => void;
};

export function SpecialtyTile({ specialty, onPress }: SpecialtyTileProps) {
  return (
    <Pressable
      onPress={onPress}
      className="w-20 items-center gap-sm active:opacity-70"
    >
      <View className="h-14 w-14 items-center justify-center rounded-full bg-accent">
        <Ionicons
          name={icons[specialty] ?? "fitness-outline"}
          size={24}
          color={colors.primary}
        />
      </View>
      <Text numberOfLines={1} className="text-sm">
        {specialty}
      </Text>
    </Pressable>
  );
}
