import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/Screen";
import { Text } from "@/components/ui/text";
import { AuthButton } from "@/features/auth/components/AuthButton";
import { AuthField } from "@/features/auth/components/AuthField";
import { AuthHeader } from "@/features/auth/components/AuthHeader";
import { useForgotPassword } from "@/features/auth/viewmodels/useForgotPassword";
import { colors, fonts, fontSize, radius } from "@/theme/tokens";
import { useRouter } from "expo-router";
import { View } from "react-native";
import { OtpInput } from "react-native-otp-entry";

const headers = {
  email: {
    title: "Forgot password?",
    subtitle: "Enter your email and we will send you a code.",
  },
  code: {
    title: "Check your email",
    subtitle: "Enter the 6-digit code we sent to",
  },
  password: {
    title: "New password",
    subtitle: "Choose a new password for your account.",
  },
};

const buttonLabels = {
  email: "Send code",
  code: "Continue",
  password: "Reset password",
};

export function ForgotPasswordScreen() {
  const router = useRouter();
  const {
    step,
    values,
    setValue,
    errors,
    loading,
    submit,
    sendCode,
    changeEmail,
  } = useForgotPassword();

  const header = headers[step];
  const subtitle =
    step === "code"
      ? `${header.subtitle} ${values.email.trim()}`
      : header.subtitle;

  return (
    <Screen scroll>
      <View className="gap-lg pt-xl">
        <AuthHeader title={header.title} subtitle={subtitle} />

        {step === "email" && (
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
        )}

        {step === "code" && (
          <View className="gap-sm">
            <OtpInput
              numberOfDigits={6}
              type="numeric"
              focusColor={colors.primary}
              onTextChange={(text) => setValue("code", text)}
              theme={{
                pinCodeContainerStyle: {
                  width: 48,
                  height: 56,
                  borderRadius: radius.sm,
                  borderColor: errors.code ? colors.danger : colors.border,
                  backgroundColor: colors.surface,
                },
                pinCodeTextStyle: {
                  fontFamily: fonts.semibold,
                  fontSize: fontSize.xxl,
                  color: colors.text,
                },
              }}
            />
            {errors.code ? (
              <Text className="text-center text-sm text-danger">
                {errors.code}
              </Text>
            ) : null}
          </View>
        )}

        {step === "password" && (
          <View className="gap-md">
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
          </View>
        )}

        <AuthButton
          label={buttonLabels[step]}
          loading={loading}
          onPress={submit}
        />

        {step === "code" && (
          <View className="items-center">
            <Button variant="link" disabled={loading} onPress={sendCode}>
              <Text>Send a new code</Text>
            </Button>
            <Button variant="link" disabled={loading} onPress={changeEmail}>
              <Text>Use a different email</Text>
            </Button>
          </View>
        )}

        <Button variant="link" onPress={() => router.replace("/login")}>
          <Text>Back to login</Text>
        </Button>
      </View>
    </Screen>
  );
}
