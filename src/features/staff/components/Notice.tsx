import { Text } from "@/components/ui/text";
import { colors } from "@/theme/tokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import { View } from "react-native";

type NoticeProps = {
  message: string;
  type: "error" | "success";
};

export function Notice({ message, type }: NoticeProps) {
  const isError = type === "error";
  const color = isError ? colors.danger : colors.success;

  return (
    <View
      className="flex-row items-center gap-sm rounded-md p-md"
      style={{ backgroundColor: `${color}14` }}
    >
      <Ionicons
        name={isError ? "alert-circle-outline" : "checkmark-circle-outline"}
        size={20}
        color={color}
      />
      <Text className="flex-1 text-md" style={{ color }}>
        {message}
      </Text>
    </View>
  );
}
