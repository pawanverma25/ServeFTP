import { Btn, Chips, T } from "@components/ui";
import { CopyableValue } from "@components/feedback/CopyableValue";
import { api, run, permissions } from "@services";
import type { State } from "@domain";
import { useT } from "@theme";
export function NetworkCard({
  s,
  host,
  setHost,
}: {
  s: State;
  host: string;
  setHost: (value: string) => void;
}) {
  const t = useT();
  return (
    <>
      <Chips
        items={["Automatic", ...s.ips]}
        value={host || "Automatic"}
        set={(x: string) => setHost(x === "Automatic" ? "" : x)}
      />
      <T size={13} color={t.muted}>
        Select an address if multiple networks are available. Automatic requires one
        address.
      </T>
      <Btn action={() => run(() => api.option("wifi"))}>Android network settings</Btn>
      <T size={13}>
        Creating a hotspot requires Nearby devices or, on older Android versions, location
        permission. ServeFTP does not read GPS coordinates.
      </T>
      <Btn
        disabled={s.running}
        action={() =>
          run(async () => {
            if (!s.hotspot) await permissions(true);
            await api.option("hotspot");
          })
        }
      >
        {s.hotspot ? "Close hotspot" : "Create local hotspot"}
      </Btn>
      {s.hotspot && (
        <CopyableValue secret label="Hotspot name · password" value={s.hotspot} />
      )}
    </>
  );
}
