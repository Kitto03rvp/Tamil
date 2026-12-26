# Tamil Nadu Samayal — Android Studio Project

This project wraps the offline **தமிழ்நாடு சமையல்** HTML/CSS/JavaScript source code inside a native Kotlin Android `WebView` using `WebViewAssetLoader` so every recipe, serving scaler, step timer, vibration alert, dark mode theme, and custom photo (`localStorage`) works offline on Android.

## Note on "Decompiled Source"
The attached source file is an HTML5 single-file app (not a binary `.apk` file), so there is no compiled Dalvik/DEX bytecode to decompile. The complete original readable source code lives in:

```
app/src/main/assets/www/index.html
```

## How to Open & Build APK in Android Studio
1. Open **Android Studio** (Ladybug or newer).
2. Click **Open** and select this `android/` project folder.
3. Let Gradle sync finish (uses Android Gradle Plugin 8.7.2, Kotlin 2.0.21, Gradle 8.9, SDK 35).
4. To build a debug APK: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
5. To build a release signed APK: **Build → Generate Signed Bundle / APK → APK**.
6. Your output APK will be created in `app/build/outputs/apk/`.

## Project Structure
- `app/src/main/java/in/tamilsamayal/app/MainActivity.kt` — Native Kotlin host with `WebViewAssetLoader`, `domStorageEnabled`, image file chooser (`ACTION_GET_CONTENT`), edge-to-edge safe-area insets, and Back button handling.
- `app/src/main/assets/www/index.html` — Original Tamil Nadu recipe app HTML/CSS/JS source code.
- `app/src/main/res/` — Adaptive launcher icons, strings, banana-leaf/turmeric colors, and DayNight theme.
- `app/src/main/AndroidManifest.xml` — App permissions (`INTERNET`, `VIBRATE`) and main activity declaration.
