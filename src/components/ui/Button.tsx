import { useT, radius, row, typography } from "@theme";
import type { PropsWithChildren } from "react";
import { Pressable } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { T } from "./Text";
type Props = PropsWithChildren<{
  action: () => void;
  primary?: boolean;
  icon?: LucideIcon;
  danger?: boolean;
  disabled?: boolean;
}>;
export function Btn({ children, action, primary, icon: Icon, danger, disabled }: Props) {
  const t = useT();
  const color = primary ? t.on : danger ? t.danger : t.ink;
  return (
    <Pressable
      disabled={disabled}
      accessibilityState={{ disabled }}
      accessibilityRole="button"
      onPress={action}
      style={({ pressed }) => ({
        ...row,
        justifyContent: "center",
        borderRadius: radius.button,
        backgroundColor: primary ? t.a : t.bg,
        paddingHorizontal: 15,
        flexShrink: 1,
        paddingVertical: 8,
        minHeight: 48,
        opacity: disabled ? 0.4 : pressed ? 0.65 : 1,
      })}
    >
      {Icon && <Icon color={color} size={18} />}
      <T
        style={{ flexShrink: 1, textAlign: "center" }}
        color={color}
        bold
        size={typography.button}
      >
        {children}
      </T>
    </Pressable>
  );
}
