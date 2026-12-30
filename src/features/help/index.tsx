import { useState } from "react";
import { HelpCircle } from "lucide-react-native";
import { Card, T, Btn } from "@components/ui";
import { api, run } from "@services";
export function ConnectionHelp() {
  const [help, expand] = useState(false);
  return (
    <Card>
      <Btn icon={HelpCircle} action={() => expand(!help)}>
        How to connect
      </Btn>
      {help && (
        <>
          <T bold>FileZilla</T>
          <T>
            Open Site Manager, create a site, choose FTP and require explicit FTP over
            TLS. Use passive mode. Enter the host, FTPS port and login above.
          </T>
          <T bold>WinSCP</T>
          <T>Choose SFTP, enter the host, SFTP port and login. Select Login.</T>
          <T>
            Compare the fingerprint on both devices before trusting the server. If a
            connection fails, check that network isolation is off and both devices share
            the same network.
          </T>
        </>
      )}
      <Btn action={() => run(() => api.option("tile"))}>Add Quick Settings tile</Btn>
      <Btn action={() => run(() => api.option("widget"))}>Add home widget</Btn>
    </Card>
  );
}
