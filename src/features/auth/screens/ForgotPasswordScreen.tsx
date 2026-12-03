import { Button } from "@/components/ui/button";
import { Header } from "@/components/ui/Header";
import { Screen } from "@/components/ui/Screen";
import { Text } from "@/components/ui/text";
import { AuthField } from "@/features/auth/components/AuthField";
import { useForgotPassword } from "@/features/auth/viewmodels/useForgotPassword";
import { View } from "react-native";

export function ForgotPasswordScreen() {
  const { step, values, setValue, errors, formError, loading, submit, sendCode } =
    useForgotPassword();

  return (
    <Screen scroll header={<Header title="Forgot password" />}>
      <View className="gap-lg pt-lg">
        {step === "email" ? (
          <>
            <Text className="text-md text-subtext">
              Enter your email and we will send you a code to reset your
              password.
            </Text>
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
          </>
        ) : (
          <>
            <Text className="text-md text-subtext">
              Enter the code we sent to {values.email.trim()} and choose a new
              password.
            </Text>
            <AuthField
              label="Code"
              icon="keypad-outline"
              placeholder="Enter The Code"
              value={values.code}
              onChangeText={(text) => setValue("code", text)}
              error={errors.code}
              keyboardType="number-pad"
              maxLength={6}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <AuthField
              label="New Password"
              icon="lock-closed-outline"
              placeholder="Enter Your New Password"
              value={values.password}
              onChangeText={(text) => setValue("password", text)}
              error={errors.password}
              secureTextEntry
              autoCapitalize="none"
            />
            <AuthField
              label="Confirm New Password"
              icon="lock-closed-outline"
              placeholder="Confirm Your New Password"
              value={values.confirmPassword}
              onChangeText={(text) => setValue("confirmPassword", text)}
              error={errors.confirmPassword}
              secureTextEntry
              autoCapitalize="none"
            />
          </>
        )}

        {formError !== "" && (
          <Text className="text-md text-danger">{formError}</Text>
        )}

        <Button size="lg" className="h-12" disabled={loading} onPress={submit}>
          <Text className="font-inter-semibold text-lg">
            {step === "email" ? "Send code" : "Reset password"}
          </Text>
        </Button>

        {step === "reset" && (
          <Button variant="link" disabled={loading} onPress={sendCode}>
            <Text>Send a new code</Text>
          </Button>
        )}
      </View>
    </Screen>
  );
}
