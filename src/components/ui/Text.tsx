import { useT, typography } from "@theme";
import { Text, type TextProps } from "react-native";
type Props = TextProps & { size?: number; bold?: boolean; color?: string };
export function T({
  children,
  size = typography.body,
  bold = false,
  color,
  style,
  ...props
}: Props) {
  const t = useT();
  return (
    <Text
      {...props}
      style={[
        {
          fontSize: size,
          color: color || t.ink,
          fontWeight: bold ? "700" : "400",
          lineHeight: size * 1.38,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
