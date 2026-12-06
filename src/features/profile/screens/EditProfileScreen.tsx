import { Button } from "@/components/ui/button";
import { Header } from "@/components/ui/Header";
import { Screen } from "@/components/ui/Screen";
import { Text } from "@/components/ui/text";
import { AuthField } from "@/features/auth/components/AuthField";
import { colors } from "@/theme/tokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps, ReactNode } from "react";
import { ActivityIndicator, View } from "react-native";
import { useEditProfile } from "../viewmodels/useEditProfile";

function Section({
  icon,
  title,
  children,
}: {
  icon: ComponentProps<typeof Ionicons>["name"];
  title: string;
  children: ReactNode;
}) {
  return (
    <View className="gap-md rounded-xl border border-border bg-surface p-md">
      <View className="flex-row items-center gap-sm">
        <View className="h-9 w-9 items-center justify-center rounded-md bg-accent">
          <Ionicons name={icon} size={18} color={colors.primary} />
        </View>
        <Text className="font-inter-semibold text-lg">{title}</Text>
      </View>
      {children}
    </View>
  );
}

export function EditProfileScreen() {
  const {
    user,
    currentPassword,
    setCurrentPassword,
    verified,
    verify,
    values,
    setValue,
    hasChanges,
    goBack,
    error,
    saving,
    save,
  } = useEditProfile();

  if (!user) return null;

  if (!verified) {
    return (
      <Screen header={<Header title="Edit Profile" />}>
        <View className="flex-1 justify-center gap-lg">
          <View className="items-center gap-sm">
            <View className="h-20 w-20 items-center justify-center rounded-full bg-accent">
              <Ionicons name="lock-closed" size={36} color={colors.primary} />
            </View>
            <Text className="font-inter-semibold text-xl">
              Confirm it&apos;s you
            </Text>
            <Text className="text-center text-md text-subtext">
              Enter your password to edit your profile.
            </Text>
          </View>
          <AuthField
            label="Password"
            icon="lock-closed-outline"
            placeholder="Enter Your Password"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            error={error}
            secureTextEntry
            autoCapitalize="none"
          />
          <Button
            size="lg"
            className="h-12"
            disabled={!currentPassword}
            onPress={verify}
          >
            <Text className="font-inter-semibold text-lg">Continue</Text>
          </Button>
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      scroll
      header={<Header title="Edit Profile" onBack={goBack} />}
      footer={
        <Button
          size="lg"
          className="h-12"
          disabled={!hasChanges || saving}
          onPress={save}
        >
          {saving ? (
            <ActivityIndicator color={colors.surface} />
          ) : (
            <Text className="font-inter-semibold text-lg">Save changes</Text>
          )}
        </Button>
      }
    >
      <View className="gap-lg py-md">
        <View className="items-center gap-sm rounded-md bg-primary p-lg">
          <View className="h-20 w-20 items-center justify-center rounded-full bg-white/20">
            <Text className="font-inter-bold text-3xl text-white">
              {user.name[0].toUpperCase()}
            </Text>
          </View>
          <Text className="font-inter-bold text-xl text-white">
            {user.name}
          </Text>
        </View>

        <Section icon="person-outline" title="Personal details">
          <AuthField
            label="Full Name"
            icon="person-outline"
            value={values.name}
            onChangeText={(text) => setValue("name", text)}
            autoCapitalize="words"
          />
          <AuthField
            label="Email"
            icon="mail-outline"
            value={values.email}
            onChangeText={(text) => setValue("email", text)}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <AuthField
            label="Phone"
            icon="call-outline"
            value={values.phone}
            onChangeText={(text) => setValue("phone", text)}
            keyboardType="phone-pad"
          />
        </Section>

        <Section icon="lock-closed-outline" title="Change password">
          <AuthField
            label="New Password"
            icon="lock-closed-outline"
            placeholder="Leave empty to keep current"
            value={values.password}
            onChangeText={(text) => setValue("password", text)}
            secureTextEntry
            autoCapitalize="none"
          />
          <AuthField
            label="Confirm New Password"
            icon="lock-closed-outline"
            placeholder="Confirm New Password"
            value={values.confirmPassword}
            onChangeText={(text) => setValue("confirmPassword", text)}
            secureTextEntry
            autoCapitalize="none"
          />
        </Section>

        {error !== "" && <Text className="text-md text-danger">{error}</Text>}
      </View>
    </Screen>
  );
}
