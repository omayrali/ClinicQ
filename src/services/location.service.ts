import { LocationUnavailableError } from "@/utils/errors";
import * as Location from "expo-location";

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export async function getLocationPermission(): Promise<{
  granted: boolean;
  canAskAgain: boolean;
}> {
  const { granted, canAskAgain } = await Location.getForegroundPermissionsAsync();
  return { granted, canAskAgain };
}

export async function requestLocationPermission(): Promise<boolean> {
  const current = await Location.getForegroundPermissionsAsync();

  if (current.granted) {
    return true;
  }

  const requested = await Location.requestForegroundPermissionsAsync();
  return requested.granted;
}

export async function getCurrentCoordinates(): Promise<Coordinates | null> {
  if (!(await requestLocationPermission())) {
    return null;
  }

  try {
    const lastKnown = await Location.getLastKnownPositionAsync();
    const position =
      lastKnown ??
      (await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      }));

    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    };
  } catch (e) {
    console.warn("location lookup failed:", e);
    throw new LocationUnavailableError();
  }
}
