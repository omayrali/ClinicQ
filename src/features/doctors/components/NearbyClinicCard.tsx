import { Text } from "@/components/ui/text";
import { DoctorPhoto } from "@/features/doctors/components/DoctorPhoto";
import type { Doctor } from "@/models/doctor.model";
import { colors } from "@/theme/tokens";
import { formatDistance } from "@/utils/distance";
import Ionicons from "@expo/vector-icons/Ionicons";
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
      <DoctorPhoto
        doctor={doctor}
        className="aspect-square w-full rounded-sm"
      />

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
