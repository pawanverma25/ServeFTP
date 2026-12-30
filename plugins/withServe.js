const { withAndroidManifest } = require("expo/config-plugins");
module.exports = (config) =>
  withAndroidManifest(config, (config) => {
    const app = config.modResults.manifest.application[0];
    app.$["android:icon"] = "@drawable/serve_launcher";
    app.$["android:roundIcon"] = "@drawable/serve_launcher";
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
