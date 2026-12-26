#!/usr/bin/env bash
# Baut die APK. Braucht aapt, dalvik-exchange, zipalign, apksigner und JDK.
# ANDROID_PLATFORM_JAR=… SIGNATUR=Ordner PRIVAT=privat.js ./build-apk.sh Ausgabe.apk
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_PLATFORM_JAR:?}" "${SIGNATUR:?}" "${PRIVAT:?}"
w="$(mktemp -d)"; trap 'rm -rf "$w"' EXIT
mkdir "$w/c"; cp -r assets "$w/assets"; cp "$PRIVAT" "$w/assets/privat.js"
javac -Xlint:-options --release 8 -classpath "$ANDROID_PLATFORM_JAR" -d "$w/c" $(find Android/java -name '*.java')
(cd "$w/c" && zip -qr ../c.jar .)
dalvik-exchange --dex --min-sdk-version=26 --output="$w/classes.dex" "$w/c.jar"
aapt package -f -M Android/AndroidManifest.xml -S Android/res -A "$w/assets" -I "$ANDROID_PLATFORM_JAR" --min-sdk-version 26 --target-sdk-version 34 --version-code "${VERSION_CODE:-1}" --version-name "${VERSION_NAME:-1.0}" -F "$w/u.apk"
(cd "$w" && aapt add u.apk classes.dex >/dev/null)
zipalign -f -p 4 "$w/u.apk" "$w/a.apk"
apksigner sign --ks "$SIGNATUR/geschichtskalender.p12" --ks-pass "file:$SIGNATUR/passwort.txt" --out "$1" "$w/a.apk"
apksigner verify "$1"
