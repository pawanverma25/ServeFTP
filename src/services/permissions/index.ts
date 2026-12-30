import { PermissionsAndroid, Platform, type Permission } from "react-native";

export async function permissions(hotspot = false) {
  const sdk = Number(Platform.Version);
  const { PERMISSIONS } = PermissionsAndroid;
  if (hotspot) {
    const permission =
      sdk >= 33 ? PERMISSIONS.NEARBY_WIFI_DEVICES : PERMISSIONS.ACCESS_FINE_LOCATION;
    if ((await PermissionsAndroid.request(permission)) !== "granted") {
      throw Error("Allow hotspot access in Android settings.");
    }
  }
  if (sdk >= 33) {
    await PermissionsAndroid.request(PERMISSIONS.POST_NOTIFICATIONS);
  }
  if (
    sdk >= 37 &&
    (await PermissionsAndroid.request(
      "android.permission.ACCESS_LOCAL_NETWORK" as Permission,
    )) !== "granted"
  ) {
    throw Error("Allow local network access in Android settings.");
  }
}
