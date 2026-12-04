import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { colors } from "@/theme/tokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import { View } from "react-native";
import MapView, { Marker } from "react-native-maps";

type ClinicMapProps = {
  clinicName: string;
  latitude: number;
  longitude: number;
  onGetDirections: () => void;
};

export function ClinicMap({
  clinicName,
  latitude,
  longitude,
  onGetDirections,
}: ClinicMapProps) {
  return (
    <View className="gap-sm">
      <View className="h-44 overflow-hidden rounded-sm border border-border">
        <MapView
          style={{ flex: 1 }}
          initialRegion={{
            latitude,
            longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          scrollEnabled={false}
          zoomEnabled={false}
          rotateEnabled={false}
          pitchEnabled={false}
        >
          <Marker coordinate={{ latitude, longitude }} title={clinicName} />
        </MapView>
      </View>

      <Button variant="outline" onPress={onGetDirections}>
        <Ionicons name="navigate-outline" size={18} color={colors.primary} />
        <Text className="ml-2">Get directions</Text>
      </Button>
    </View>
  );
}
