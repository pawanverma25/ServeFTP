import { useState } from "react";
import { useT, radius, spacing, typography } from "@theme";
import { View, TextInput } from "react-native";
import { T } from "./Text";
type Props = {
  label: string;
  value: string | number | undefined;
  set: (text: string) => void;
  number?: boolean;
  secret?: boolean;
  placeholder?: string;
};
export function Field({ label, value, set, number, secret, placeholder }: Props) {
  const t = useT();
  const [focused, focus] = useState(false);
  return (
    <View style={{ gap: spacing.small }}>
      <T size={typography.label} bold color={t.muted}>
        {label}
      </T>
      <TextInput
        onFocus={() => focus(true)}
        onBlur={() => focus(false)}
        accessibilityLabel={label}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry={!!secret}
        keyboardType={number ? "number-pad" : "default"}
        value={String(value ?? "")}
        onChangeText={set}
        placeholder={placeholder}
        placeholderTextColor={t.muted}
        style={{
          minHeight: 48,
          borderWidth: 1,
          borderColor: focused ? t.ink : t.line,
          backgroundColor: t.bg,
          borderRadius: radius.field,
          paddingHorizontal: 14,
          paddingVertical: spacing.medium,
          color: t.ink,
          fontSize: 16,
        }}
      />
    </View>
  );
}
