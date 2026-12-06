import { Button } from "@/components/ui/button";
import { Header } from "@/components/ui/Header";
import { Screen } from "@/components/ui/Screen";
import { Text } from "@/components/ui/text";
import { colors } from "@/theme/tokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import { View } from "react-native";
import { ProfileMenuItem } from "../components/ProfileMenuItem";
import { useProfile } from "../viewmodels/useProfile";

export function ProfileScreen() {
  const {
    user,
    openAppointments,
    openNotifications,
    openTerms,
    openEditProfile,
    logout,
  } = useProfile();

  if (!user) return null;

  return (
    <Screen
      scroll
      header={<Header title="Profile" showBack={false} />}
      edges={["top"]}
    >
      <View className="gap-lg pt-md">
        <View className="items-center gap-md rounded-md bg-primary p-lg">
          <View className="h-20 w-20 items-center justify-center rounded-full bg-white/20">
            <Text className="font-inter-bold text-3xl text-white">
              {user.name[0].toUpperCase()}
            </Text>
          </View>
          <Text className="font-inter-bold text-xl text-white">
            {user.name}
          </Text>

          <View className="w-full gap-sm rounded-sm bg-white/15 p-md">
            <View className="flex-row items-center gap-sm">
              <Ionicons name="mail-outline" size={18} color="white" />
              <Text numberOfLines={1} className="flex-1 text-md text-white">
                {user.email}
              </Text>
            </View>
            {user.phone !== "" && (
              <View className="flex-row items-center gap-sm">
                <Ionicons name="call-outline" size={18} color="white" />
                <Text className="text-md text-white">{user.phone}</Text>
              </View>
            )}
          </View>
        </View>

        <View className="gap-sm">
          <Text className="font-inter-semibold text-lg">Account</Text>
          <ProfileMenuItem
            icon="create-outline"
            label="Edit Profile"
            onPress={openEditProfile}
          />
          <ProfileMenuItem
            icon="calendar-outline"
            label="My Appointments"
            onPress={openAppointments}
          />
          <ProfileMenuItem
            icon="notifications-outline"
            label="Notifications"
            onPress={openNotifications}
          />
          <ProfileMenuItem
            icon="document-text-outline"
            label="Terms and Conditions"
            onPress={openTerms}
          />
        </View>

        <Button size="lg" variant="outline" className="h-12" onPress={logout}>
          <Ionicons name="log-out-outline" size={20} color={colors.danger} />
          <Text className="font-inter-semibold text-lg text-danger">
            Logout
          </Text>
        </Button>
      </View>
    </Screen>
  );
}
