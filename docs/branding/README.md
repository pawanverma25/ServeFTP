# ServeFTP artwork

The folder silhouette uses two arrow cutouts so either arrow stays visible when Android tints the mark. The launcher uses white on black. The themed layer contains only the alpha mask. The Quick Settings and notification vector in the native module uses the same 24-unit geometry.

## Edit and reproduce

1. Install the locked dependencies with `npm ci`.
2. Edit `assets/branding/mark.svg` in the 24 × 24 view box. Keep the even-odd fill and update the native `ic_serve.xml` path to match. Keep essential details inside the adaptive icon safe zone.
3. Edit `assets/branding/feature.svg` for the Play feature graphic. The renderer embeds the linked mark and uses the bundled Inter Medium and Bold fonts.
4. Run `npm run branding:generate` and review the PNGs. Commit the source and exports together. `npm run branding:check` validates pixel content, dimensions and PNG color type. This also runs under `npm run verify`.
5. Run the normal Android prebuild to update the generated resources. Verify regular and themed icons on a launcher, including round and squircle masks. Check the splash at cold start and confirm pinned controls after an upgrade.

## Google Play phone listing

Upload only reviewed final assets from `store/google-play/en-US` to the [Play Console listing](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en).

| File | Format |
| --- | --- |
| `icon/serveftp.png` | 512 × 512 RGBA, full square without a shadow |
| `feature-graphic/serveftp.png` | 1024 × 500 RGB |
| `screenshots/*.png` | 1080 × 1920 RGB, two to eight actual phone captures |

The branding check warns if there are fewer than two captures. Keep drafts separate and verify the listing against a release build before submission. Use only isolated test data, conceal credentials and remove personal details from the device status bar and Quick Settings panel.
