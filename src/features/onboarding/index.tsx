import { Card, T } from "@components/ui";
export function OnboardingCard() {
  return (
    <Card>
      <T bold size={20}>
        Share in three steps
      </T>
      <T>1. Connect both devices to the same Wi-Fi or hotspot.</T>
      <T>2. Choose a folder. Sharing starts in read-only mode.</T>
      <T>3. Start the server and enter the details in your desktop client.</T>
    </Card>
  );
}
