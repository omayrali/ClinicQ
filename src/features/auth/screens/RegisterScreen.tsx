import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/Screen";
import { Text } from "@/components/ui/text";
import { AuthButton } from "@/features/auth/components/AuthButton";
import { AuthField } from "@/features/auth/components/AuthField";
import { AuthHeader } from "@/features/auth/components/AuthHeader";
import { GoogleButton } from "@/features/auth/components/GoogleButton";
import { useRegister } from "@/features/auth/viewmodels/useRegister";
import { useRouter } from "expo-router";
import { View } from "react-native";

export function RegisterScreen() {
  const router = useRouter();
  const { values, setValue, errors, loading, submit, submitGoogle } =
    useRegister();

  return (
    <Screen scroll>
      <View className="gap-lg pt-xl">
        <AuthHeader
          title="Create your account"
          subtitle="Book clinic appointments in a few taps"
        />

        <View className="gap-md">
          <AuthField
            label="Full Name"
            icon="person-outline"
            placeholder="Enter Your Full Name"
            value={values.name}
            onChangeText={(text) => setValue("name", text)}
            error={errors.name}
            autoCapitalize="words"
          />
          <AuthField
            label="Email"
            icon="mail-outline"
            placeholder="Enter Your Email"
            value={values.email}
            onChangeText={(text) => setValue("email", text)}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <AuthField
            label="Phone"
            icon="call-outline"
            placeholder="Enter Your Phone"
            value={values.phone}
            onChangeText={(text) => setValue("phone", text)}
            error={errors.phone}
            keyboardType="phone-pad"
          />
          <AuthField
            label="Password"
            icon="lock-closed-outline"
            placeholder="Enter Your Password"
            value={values.password}
            onChangeText={(text) => setValue("password", text)}
            error={errors.password}
            secureTextEntry
            autoCapitalize="none"
          />
          <AuthField
            label="Confirm Password"
            icon="lock-closed-outline"
            placeholder="Confirm Your Password"
            value={values.confirmPassword}
            onChangeText={(text) => setValue("confirmPassword", text)}
            error={errors.confirmPassword}
            secureTextEntry
            autoCapitalize="none"
          />
        </View>

        <AuthButton label="Sign up" loading={loading} onPress={submit} />

        <GoogleButton loading={loading} onPress={submitGoogle} />

        <Button variant="link" onPress={() => router.push("/terms")}>
          <Text>Terms and Conditions</Text>
        </Button>

        <View className="flex-row items-center justify-center">
          <Text className="text-md text-subtext">Already have an account?</Text>
          <Button variant="link" onPress={() => router.replace("/login")}>
            <Text>Sign in</Text>
          </Button>
        </View>
      </View>
    </Screen>
  );
}
