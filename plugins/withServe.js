const { withAndroidManifest } = require("expo/config-plugins");
module.exports = (config) =>
  withAndroidManifest(config, (config) => {
    const app = config.modResults.manifest.application[0];
    app.$["android:fullBackupContent"] = "false";
    app.$["android:dataExtractionRules"] = "@xml/serve_extraction";
    // In-place prebuilds may retain references to the retired launcher drawable.
    app.$["android:icon"] = "@mipmap/ic_launcher";
    app.$["android:roundIcon"] = "@mipmap/ic_launcher_round";
    const activity = app.activity.find((a) =>
      a.$["android:name"].endsWith("MainActivity"),
    );
    activity["intent-filter"] ??= [];
    if (
      !activity["intent-filter"].some((f) =>
        f.action?.some(
          (a) =>
            a.$["android:name"] ===
            "android.service.quicksettings.action.QS_TILE_PREFERENCES",
        ),
      )
    ) {
      activity["intent-filter"].push({
        action: [
          {
            $: {
              "android:name": "android.service.quicksettings.action.QS_TILE_PREFERENCES",
            },
          },
        ],
        category: [{ $: { "android:name": "android.intent.category.DEFAULT" } }],
      });
    }
    return config;
  });

const { withAppBuildGradle } = require("expo/config-plugins");
const manifest = module.exports;
module.exports = (config) =>
  withAppBuildGradle(manifest(config), (config) => {
    const flag = "-DCMAKE_OBJECT_PATH_MAX=250";
    if (!config.modResults.contents.includes(flag)) {
      config.modResults.contents +=
        '\nandroid { defaultConfig { externalNativeBuild { cmake { arguments "' +
        flag +
        '" } } } }\n';
    }
    return config;
  });
