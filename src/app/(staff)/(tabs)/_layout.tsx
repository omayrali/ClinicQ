import { StaffMenu } from "@/features/staff/components/StaffMenu";
import { colors, fonts } from "@/theme/tokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import { View } from "react-native";

export default function StaffTabs() {
  return (
    <View className="flex-1">
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.muted,
          tabBarLabelStyle: { fontFamily: fonts.medium },
        }}
      >
        <Tabs.Screen
          name="dashboard"
          options={{
            title: "Home",
            tabBarIcon: ({ size, focused }) => (
              <Ionicons name="home-outline" size={size} color={focused ? colors.primary : colors.muted} />
            ),
          }}
        />
        <Tabs.Screen
          name="appointments"
          options={{
            title: "Appointments",
            tabBarIcon: ({ size, focused }) => (
              <Ionicons name="calendar-outline" size={size} color={focused ? colors.primary : colors.muted} />
            ),
          }}
        />
        <Tabs.Screen
          name="doctor-profile"
          options={{
            title: "Doctor Profile",
            tabBarIcon: ({ size, focused }) => (
              <Ionicons name="person-outline" size={size} color={focused ? colors.primary : colors.muted} />
            ),
          }}
        />
      </Tabs>
      <StaffMenu />
    </View>
  );
}