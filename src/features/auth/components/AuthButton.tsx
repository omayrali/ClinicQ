import { Button, type ButtonProps } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { colors } from "@/theme/tokens";
import { ActivityIndicator } from "react-native";

type AuthButtonProps = Omit<ButtonProps, "children"> & {
  label: string;
  loading?: boolean;
};

export function AuthButton({ label, loading, ...rest }: AuthButtonProps) {
  return (
    <Button size="lg" className="h-12" disabled={loading} {...rest}>
      {loading ? (
        <ActivityIndicator color={colors.surface} />
      ) : (
        <Text className="font-inter-semibold text-lg">{label}</Text>
      )}
    </Button>
  );
}
