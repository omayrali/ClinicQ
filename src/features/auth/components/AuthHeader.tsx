import { Text } from "@/components/ui/text";
import { Image, View } from "react-native";

type AuthHeaderProps = {
  title: string;
  subtitle: string;
};

export function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  return (
    <View className="items-center gap-sm">
      <Image
        source={require("../../../public/images/ClinicQ-icon.png")}
        className="h-20 w-20"
        resizeMode="contain"
      />
      <Text className="font-inter-bold text-xxl text-text">{title}</Text>
      <Text className="text-center text-md text-subtext">{subtitle}</Text>
    </View>
  );
}
