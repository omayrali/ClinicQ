import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import type { Gender } from "@/models/doctor.model";
import { colors } from "@/theme/tokens";
import { getDoctorPhotoSource } from "@/utils/doctorPhoto";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { ActivityIndicator, Pressable, View } from "react-native";

type DoctorPhotoPickerProps = {
  photoUrl?: string;
  gender?: Gender;
  uploading: boolean;
  onChange: () => void;
};

export function DoctorPhotoPicker({ photoUrl, gender, uploading, onChange }: DoctorPhotoPickerProps) {
  return (
    <View className="items-center gap-md">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Change profile photo"
        onPress={onChange}
        disabled={uploading}
        className="active:opacity-80"
      >
        <View className="h-28 w-28 overflow-hidden rounded-full border-2 border-border bg-secondary">
          <Image
            source={getDoctorPhotoSource(photoUrl, gender)}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
            contentPosition="top"
          />
          {uploading && (
            <View className="absolute inset-0 items-center justify-center bg-black/40">
              <ActivityIndicator color="white" />
            </View>
          )}
        </View>
        <View className="absolute bottom-0 right-0 h-9 w-9 items-center justify-center rounded-full border-2 border-surface bg-primary">
          <Ionicons name="camera" size={16} color={colors.surface} />
        </View>
      </Pressable>

      <Button variant="outline" size="sm" disabled={uploading} onPress={onChange}>
        <Ionicons name="image-outline" size={16} color={colors.primary} />
        <Text className="text-primary">{uploading ? "Uploading..." : "Change photo"}</Text>
      </Button>
    </View>
  );
}
