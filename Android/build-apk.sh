#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_PLATFORM_JAR:?Pfad zur android.jar ab API 34 angeben}"
: "${ANDROID_BUILD_TOOLS:?Pfad zu den Android Build Tools angeben}"
: "${APK_KEYSTORE:?Pfad zum Android-Signierschlüssel angeben}"
: "${APK_KEY_PASSWORD:?Passwort zum Android-Signierschlüssel angeben}"
output="${1:-../Ein-Blatt-fuer-heute-Regional-1.9.apk}"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
source="app/src/main"
sources=("$source"/java/de/ochtrup/tagesblatt/*.java)
mkdir -p "$work/classes" "$work/dex"
if [[ -n "${ECJ_JAR:-}" ]]; then
  java -jar "$ECJ_JAR" -source 8 -target 8 -proc:none -classpath "$ANDROID_PLATFORM_JAR" \
    -d "$work/classes" "${sources[@]}"
else
  javac -source 8 -target 8 -classpath "$ANDROID_PLATFORM_JAR" \
    -d "$work/classes" "${sources[@]}"
fi
(cd "$work/classes" && zip -qr "$work/classes.jar" .)
"$ANDROID_BUILD_TOOLS/d8" --min-api 26 --lib "$ANDROID_PLATFORM_JAR" --output "$work/dex" "$work/classes.jar"
"$ANDROID_BUILD_TOOLS/aapt" package -f -M "$source/AndroidManifest.xml" -S "$source/res" \
  -A "$source/assets" -I "$ANDROID_PLATFORM_JAR" --min-sdk-version 26 --target-sdk-version 34 \
  --version-code 10 --version-name 1.9 -F "$work/unsigned.apk"
(cd "$work/dex" && "$ANDROID_BUILD_TOOLS/aapt" add "$work/unsigned.apk" classes.dex)
"$ANDROID_BUILD_TOOLS/zipalign" -f -p 4 "$work/unsigned.apk" "$work/aligned.apk"
"$ANDROID_BUILD_TOOLS/apksigner" sign --ks "$APK_KEYSTORE" --ks-pass env:APK_KEY_PASSWORD \
  --out "$output" "$work/aligned.apk"
"$ANDROID_BUILD_TOOLS/apksigner" verify "$output"
