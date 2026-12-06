import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { colors } from "@/theme/tokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import { View } from "react-native";
import { WebView } from "react-native-webview";

type ClinicMapProps = {
  clinicName: string;
  latitude: number;
  longitude: number;
  onGetDirections: () => void;
};

function buildMapHtml(latitude: number, longitude: number) {
  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<style>html, body, #map { height: 100%; margin: 0; }</style>
</head>
<body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
var map = L.map("map", {
  zoomControl: false,
  dragging: false,
  touchZoom: false,
  doubleClickZoom: false,
  scrollWheelZoom: false,
  boxZoom: false,
  keyboard: false
}).setView([${latitude}, ${longitude}], 16);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap"
}).addTo(map);

L.circleMarker([${latitude}, ${longitude}], {
  radius: 10,
  color: "#FFFFFF",
  weight: 3,
  fillColor: "${colors.primary}",
  fillOpacity: 1
}).addTo(map);
</script>
</body>
</html>`;
}

export function ClinicMap({
  clinicName,
  latitude,
  longitude,
  onGetDirections,
}: ClinicMapProps) {
  return (
    <View className="gap-sm">
      <View
        className="h-44 overflow-hidden rounded-sm border border-border"
        pointerEvents="none"
        accessibilityLabel={`Map showing ${clinicName}`}
      >
        <WebView
          originWhitelist={["*"]}
          source={{ html: buildMapHtml(latitude, longitude) }}
          scrollEnabled={false}
          style={{ flex: 1 }}
        />
      </View>

      <Button variant="outline" onPress={onGetDirections}>
        <Ionicons name="navigate-outline" size={18} color={colors.primary} />
        <Text className="ml-2">Get directions</Text>
      </Button>
    </View>
  );
}
