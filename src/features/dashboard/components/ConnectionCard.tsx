import { Card, T } from "@components/ui";
import { CopyableValue } from "@components/feedback/CopyableValue";
import type { Settings, State } from "@domain";
import { ConnectionQRCode } from "./ConnectionQRCode";
export function ConnectionCard({
  c,
  s,
  protocols,
  host,
}: {
  c: Settings;
  s: State;
  protocols: string[];
  host: string;
}) {
  return (
    <Card>
      <T bold size={19}>
        Connection details
      </T>
      <CopyableValue label="Host" value={host} />
      {protocols.map((p) => (
        <CopyableValue
          key={p}
          label={p === "FTPS" ? "Explicit FTPS port" : "SFTP port"}
          value={String(p === "FTPS" ? c.ftp : c.ssh)}
        />
      ))}
      <CopyableValue label="Username" value={c.user} />
      <CopyableValue label="Password" value={c.password} secret />
      <ConnectionQRCode c={c} protocols={protocols} host={host} />{" "}
      {protocols.includes("FTPS") && (
        <CopyableValue label="Certificate SHA-256" value={s.tls} />
      )}
      {protocols.includes("SFTP") && <CopyableValue label="SSH host key" value={s.ssh} />}
    </Card>
  );
}
