import JSZip from 'jszip';

import settingsGradle from '../../android/settings.gradle.kts?raw';
import rootBuildGradle from '../../android/build.gradle.kts?raw';
import gradleProps from '../../android/gradle.properties?raw';
import gradleWrapperProps from '../../android/gradle/wrapper/gradle-wrapper.properties?raw';
import appBuildGradle from '../../android/app/build.gradle.kts?raw';
import proguardRules from '../../android/app/proguard-rules.pro?raw';
import androidManifest from '../../android/app/src/main/AndroidManifest.xml?raw';
import mainActivityKt from '../../android/app/src/main/java/in/tamilsamayal/app/MainActivity.kt?raw';
import activityMainXml from '../../android/app/src/main/res/layout/activity_main.xml?raw';
import stringsXml from '../../android/app/src/main/res/values/strings.xml?raw';
import colorsXml from '../../android/app/src/main/res/values/colors.xml?raw';
import themesXml from '../../android/app/src/main/res/values/themes.xml?raw';
import nightThemesXml from '../../android/app/src/main/res/values-night/themes.xml?raw';
import backupRulesXml from '../../android/app/src/main/res/xml/backup_rules.xml?raw';
import dataExtractionRulesXml from '../../android/app/src/main/res/xml/data_extraction_rules.xml?raw';
import icLauncherXml from '../../android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml?raw';
import icLauncherRoundXml from '../../android/app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml?raw';
import icLauncherBgXml from '../../android/app/src/main/res/drawable/ic_launcher_background.xml?raw';
import icLauncherFgXml from '../../android/app/src/main/res/drawable/ic_launcher_foreground.xml?raw';
import webIndexHtml from '../../android/app/src/main/assets/www/index.html?raw';
import readmeMd from '../../android/README.md?raw';

export const ANDROID_PROJECT_FILES: Record<string, string> = {
  'README.md': readmeMd,
  'settings.gradle.kts': settingsGradle,
  'build.gradle.kts': rootBuildGradle,
  'gradle.properties': gradleProps,
  'gradle/wrapper/gradle-wrapper.properties': gradleWrapperProps,
  'app/build.gradle.kts': appBuildGradle,
  'app/proguard-rules.pro': proguardRules,
  'app/src/main/AndroidManifest.xml': androidManifest,
  'app/src/main/java/in/tamilsamayal/app/MainActivity.kt': mainActivityKt,
  'app/src/main/res/layout/activity_main.xml': activityMainXml,
  'app/src/main/res/values/strings.xml': stringsXml,
  'app/src/main/res/values/colors.xml': colorsXml,
  'app/src/main/res/values/themes.xml': themesXml,
  'app/src/main/res/values-night/themes.xml': nightThemesXml,
  'app/src/main/res/xml/backup_rules.xml': backupRulesXml,
  'app/src/main/res/xml/data_extraction_rules.xml': dataExtractionRulesXml,
  'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml': icLauncherXml,
  'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml': icLauncherRoundXml,
  'app/src/main/res/drawable/ic_launcher_background.xml': icLauncherBgXml,
  'app/src/main/res/drawable/ic_launcher_foreground.xml': icLauncherFgXml,
  'app/src/main/assets/www/index.html': webIndexHtml,
};

export const ANDROID_TREE_PREVIEW = `TamilNaduSamayal/
├── settings.gradle.kts
├── build.gradle.kts
├── gradle.properties
├── gradle/wrapper/gradle-wrapper.properties
├── README.md
└── app/
    ├── build.gradle.kts
    ├── proguard-rules.pro
    └── src/main/
        ├── AndroidManifest.xml
        ├── java/in/tamilsamayal/app/
        │   └── MainActivity.kt
        ├── assets/www/
        │   └── index.html
        └── res/
            ├── layout/activity_main.xml
            ├── values/{strings,colors,themes}.xml
            ├── values-night/themes.xml
            ├── xml/{backup_rules,data_extraction_rules}.xml
            ├── drawable/ic_launcher_{background,foreground}.xml
            ├── mipmap-anydpi-v26/ic_launcher{,_round}.xml
            └── mipmap-xxxhdpi/ic_launcher{,_round}.png`;

export async function downloadAndroidStudioZip(): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('TamilNaduSamayal');
  if (!root) {
    throw new Error('Could not create zip folder');
  }

  for (const [filePath, content] of Object.entries(ANDROID_PROJECT_FILES)) {
    root.file(filePath, content);
  }

  try {
    const iconResp = await fetch('/pwa-192x192.png');
    if (iconResp.ok) {
      const iconBuf = await iconResp.arrayBuffer();
      root.file('app/src/main/res/mipmap-xxxhdpi/ic_launcher.png', iconBuf);
      root.file('app/src/main/res/mipmap-xxxhdpi/ic_launcher_round.png', iconBuf);
    }
  } catch {
    // Adaptive vector icons are already bundled in XML
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'TamilNaduSamayal-AndroidStudio.zip';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
