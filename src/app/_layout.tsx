import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import "../../global.css";

import { AnimatedSplash } from "@/components/AnimatedSplash";
import { SessionProvider, useSession } from "@/context/SessionContext";
import {
  configureLocalNotifications,
  requestNotificationPermission,
} from "@/services/localNotification.service";
import { requestLocationPermission } from "@/services/location.service";
import { PortalHost } from "@rn-primitives/portal";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useCallback, useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Toaster } from "sonner-native";

SplashScreen.preventAutoHideAsync();
configureLocalNotifications();

function RootNavigator() {
  const { user, isLoading } = useSession();
  const [splashDone, setSplashDone] = useState(false);
  const finishSplash = useCallback(() => setSplashDone(true), []);

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  useEffect(() => {
    async function askPermissions() {
      try {
        await requestNotificationPermission();
        await requestLocationPermission();
      } catch (error) {
        console.warn("Permission request failed", error);
      }
    }

    askPermissions();
  }, []);

  if (isLoading || !splashDone) {
    return <AnimatedSplash onFinish={finishSplash} />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      <Stack.Protected guard={user?.role === "patient"}>
        <Stack.Screen name="(patient)" />
      </Stack.Protected>

      <Stack.Protected guard={user?.role === "staff"}>
        <Stack.Screen name="(staff)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!loaded && !error) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SessionProvider>
        <RootNavigator />
        <PortalHost />
      </SessionProvider>
      <Toaster />
    </GestureHandlerRootView>
  );
}
