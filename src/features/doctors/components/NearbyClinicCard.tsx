import { Text } from "@/components/ui/text";
import { CLINIC_IMAGE } from "@/constants/image.constants";
import type { Doctor } from "@/models/doctor.model";
import { colors } from "@/theme/tokens";
import { formatDistance } from "@/utils/distance";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { Pressable, View } from "react-native";

type NearbyClinicCardProps = {
  doctor: Doctor;
  clinicName: string;
  distanceKm: number;
  onPress: () => void;
};

export function NearbyClinicCard({
  doctor,
  clinicName,
  distanceKm,
  onPress,
}: NearbyClinicCardProps) {
  return (
    <Pressable
      onPress={onPress}
      className="w-40 gap-md rounded-sm border border-border bg-surface p-md"
    >
      <View className="aspect-square w-full overflow-hidden rounded-sm bg-secondary">
        <Image
          source={CLINIC_IMAGE}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
        />
      </View>

      <View className="gap-xs">
        <Text numberOfLines={1} className="font-inter-semibold text-md">
          {doctor.name}
        </Text>
        <Text numberOfLines={1} className="text-sm text-muted">
          {clinicName}
        </Text>
      </View>

      <View className="flex-row items-center gap-xs">
        <Ionicons name="location-outline" size={14} color={colors.primary} />
        <Text className="font-inter-medium text-sm text-primary">
          {formatDistance(distanceKm)}
        </Text>
      </View>
    </Pressable>
  );
}
