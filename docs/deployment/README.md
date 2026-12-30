# Android builds

After `npm ci`, run `npm run build:apk` for .artifacts/apk/ServeFTP.apk or `npm run build:aab` for .artifacts/aab/ServeFTP.aab. Both commands run setup and Android unit tests. Build sequentially. Local release-mode output uses test signing and is unsuitable for store publication.

## Distribution checklist

1. Run [verification](../testing/README.md). Confirm the application ID, version, signing credentials and foreground service declaration.
2. Run `npm run build:engine` before EAS upload. Git ignores the generated AAR. The EAS ignore rules include it.
3. With an authorized EAS project, use the preview profile for internal APK testing and production for an AAB. Review signing identity, bundled native libraries, alignment and release behavior on target devices.
4. Retain the tested artifact, checksum and source revision. For a regression, halt rollout and prepare a corrected build with a higher version code.

## Artifact inspection

Run `npm run verify:artifact -- apk` or `npm run verify:artifact -- aab` after packaging. Inspect the reported digest and archive contents. GitHub Actions separates mobile quality, Go tests and Android builds across quality.yml, engine-tests.yml and android-build.yml.
