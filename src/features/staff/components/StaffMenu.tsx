import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { colors } from "@/theme/tokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { Modal, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStaffMenu } from "../viewmodels/useStaffMenu";

type IconName = ComponentProps<typeof Ionicons>["name"];

type MenuItemProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
};

function MenuItem({ icon, label, onPress }: MenuItemProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="flex-row items-center gap-md rounded-md px-md py-md active:bg-secondary"
    >
      <Ionicons name={icon} size={22} color={colors.primary} />
      <Text className="flex-1 font-inter-medium text-lg">{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}

export function StaffMenu() {
  const { open, setOpen, userName, userEmail, goTo, logout } = useStaffMenu();

  return (
    <>
      <Button
        variant="outline"
        size="icon"
        className="h-11 w-11 rounded-full"
        accessibilityLabel="Open menu"
        onPress={() => setOpen(true)}
      >
        <Ionicons name="menu" size={22} color={colors.text} />
      </Button>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <View className="flex-1 flex-row">
          <Pressable
            accessibilityLabel="Close menu"
            className="flex-1 bg-black/40"
            onPress={() => setOpen(false)}
          />

          <SafeAreaView className="w-72 justify-between rounded-l-xl bg-surface">
            <View>
              <View className="gap-md bg-primary p-lg">
                <View className="h-14 w-14 items-center justify-center rounded-full bg-white/20">
                  <Text className="font-inter-bold text-2xl text-white">
                    {userName.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View className="gap-xs">
                  <Text numberOfLines={1} className="font-inter-bold text-xl text-white">
                    {userName}
                  </Text>
                  <Text numberOfLines={1} className="text-md text-white/80">
                    {userEmail}
                  </Text>
                </View>
                <View className="self-start rounded-pill bg-white/20 px-3 py-1">
                  <Text className="text-sm font-inter-medium text-white">Clinic staff</Text>
                </View>
              </View>

              <View className="gap-xs p-sm">
                <MenuItem icon="home-outline" label="Home" onPress={() => goTo("/dashboard")} />
                <MenuItem
                  icon="calendar-outline"
                  label="Appointments"
                  onPress={() => goTo("/(staff)/(tabs)/appointments")}
                />
                <MenuItem
                  icon="person-outline"
                  label="Doctor profile"
                  onPress={() => goTo("/doctor-profile")}
                />
              </View>
            </View>

            <View className="border-t border-border p-md">
              <Button variant="outline" className="h-12" onPress={logout}>
                <Ionicons name="log-out-outline" size={20} color={colors.danger} />
                <Text className="font-inter-semibold text-lg text-danger">Logout</Text>
              </Button>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}
