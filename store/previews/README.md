# ServeFTP phone artwork

The eight PNGs in `previews/en-US` are **design mockups only**. They use synthetic data and simplified vector illustrations. Keep them out of Play Console. The final concept combines system controls that usually appear on separate surfaces.

Run `npm ci` at the repository root. The editable layout and captions live in `scripts/store/screenshots.mjs`. Run `node scripts/store/screenshots.mjs` to regenerate these previews from the SVG mark, Inter, and the embedded scene definitions.

## Prepare actual Android screenshots

1. Capture the current Android app in portrait on an isolated demo phone or emulator using synthetic content. Use PNG files at least 800 × 1496 pixels. Hide personal notifications, credentials, identifying details, and real network data. Check QR contents separately.
2. Save captures under the ignored `.artifacts/play-captures/` folder with these names.

| File | Screen |
| --- | --- |
| 01.png | Online dashboard |
| 02.png | Choose folder |
| 03.png | QR connection sheet |
| 04.png | Secure connection setup |
| 05.png | Active transfers |
| 06.png | File permissions |
| 07.png | Appearance |
| 08.png | Home screen widget or Quick Settings |

3. To adjust headlines for different captures, place an optional `captions.json` in the capture directory. For example, `{"01.png":["Your phone.","Your file server."]}`. Each line takes up to 17 characters. Avoid XML punctuation.
4. Run `node scripts/store/screenshots.mjs --captures`. The generator writes only the available slots to `store/google-play/en-US/screenshots/` as 1080 × 1920 RGB PNGs. It preserves the capture aspect ratio. Older output files remain untouched when their inputs are absent.
5. Review each result for clipping, caption accuracy, privacy, and consistency with the current release. Use at least two genuine screenshots. Check the [Play Store preview asset guidelines](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en) before uploading.
