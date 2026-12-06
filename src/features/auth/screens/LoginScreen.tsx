import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/Screen";
import { Text } from "@/components/ui/text";
import { AuthButton } from "@/features/auth/components/AuthButton";
import { AuthField } from "@/features/auth/components/AuthField";
import { AuthHeader } from "@/features/auth/components/AuthHeader";
import { GoogleButton } from "@/features/auth/components/GoogleButton";
import { useLogin } from "@/features/auth/viewmodels/useLogin";
import { useRouter } from "expo-router";
import { View } from "react-native";

export function LoginScreen() {
  const router = useRouter();
  const {
    email,
    setEmail,
    password,
    setPassword,
    emailError,
    passwordError,
    loading,
    submit,
    submitGoogle,
  } = useLogin();

  return (
    <Screen scroll>
      <View className="gap-lg pt-xl">
        <AuthHeader
          title="Welcome back"
          subtitle="Sign in to manage your appointments"
        />

        <View className="gap-md">
          <AuthField
            label="Email"
            icon="mail-outline"
            placeholder="Enter Your Email"
            value={email}
            onChangeText={setEmail}
            error={emailError}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <AuthField
            label="Password"
            icon="lock-closed-outline"
            placeholder="Enter Your Password"
            value={password}
            onChangeText={setPassword}
            error={passwordError}
            secureTextEntry
            autoCapitalize="none"
          />
        </View>

        <AuthButton label="Login" loading={loading} onPress={submit} />

        <GoogleButton loading={loading} onPress={submitGoogle} />

        <Button variant="link" onPress={() => router.push("/forgot-password")}>
          <Text>Forgot password?</Text>
        </Button>

        <View className="flex-row items-center justify-center">
          <Text className="text-md text-subtext">
            {"Don't have an account?"}
          </Text>
          <Button variant="link" onPress={() => router.replace("/register")}>
            <Text>Sign up</Text>
          </Button>
        </View>
      </View>
    </Screen>
  );
}
