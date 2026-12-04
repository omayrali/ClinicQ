import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { colors } from "@/theme/tokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import { View } from "react-native";

type GoogleButtonProps = {
  loading: boolean;
  onPress: () => void;
};

export function GoogleButton({ loading, onPress }: GoogleButtonProps) {
  return (
    <View className="gap-lg">
      <View className="flex-row items-center gap-md">
        <View className="h-px flex-1 bg-border" />
        <Text className="text-sm text-muted">or</Text>
        <View className="h-px flex-1 bg-border" />
      </View>

      <Button
        variant="outline"
        size="lg"
        className="h-12 gap-3 rounded-sm border-border bg-surface"
        disabled={loading}
        onPress={onPress}
      >
        <Ionicons name="logo-google" size={20} color={colors.text} />
        <Text className="font-inter-semibold text-lg">
          Continue with Google
        </Text>
      </Button>
    </View>
  );
}
