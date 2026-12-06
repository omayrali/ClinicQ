import { useSession } from "@/context/SessionContext";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";

export function useStaffMenu() {
  const router = useRouter();
  const { user, signOut } = useSession();
  const [open, setOpen] = useState(false);

  function goTo(path: "/dashboard" | "/(staff)/(tabs)/appointments" | "/doctor-profile") {
    setOpen(false);
    router.navigate(path);
  }

  function logout() {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      { text: "Confirm", style: "destructive", onPress: confirmLogout },
    ]);
  }

  function confirmLogout() {
    setOpen(false);
    signOut();
    router.replace("/");
  }

  return {
    open,
    setOpen,
    userName: user?.name ?? "",
    userEmail: user?.email ?? "",
    goTo,
    logout,
  };
}
