#!/usr/bin/env bash
# Signs the release APK with your Eira key (GitHub secret EIRA_SIGNING = "password|base64-of-p12").
# The same key on every build lets each new APK install as an update over the old one.
set -euo pipefail
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
UNSIGNED=android/app/build/outputs/apk/release/app-release-unsigned.apk
"$BT/zipalign" -f -p 4 "$UNSIGNED" aligned.apk

if [ -n "${EIRA_SIGNING:-}" ]; then
  PW="${EIRA_SIGNING%%|*}"
  printf '%s' "${EIRA_SIGNING#*|}" | base64 -d > eira.p12
else
  echo "::warning::The EIRA_SIGNING secret is missing, so this APK uses a temporary key. Add the secret (see SETUP.md) or later updates will not install over this one."
  PW=temporary-key
  keytool -genkeypair -keystore eira.p12 -storetype PKCS12 -storepass "$PW" -keypass "$PW" \
    -alias eira -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Eira"
fi

"$BT/apksigner" sign --ks eira.p12 --ks-type PKCS12 --ks-pass "pass:$PW" --ks-key-alias eira --out eira.apk aligned.apk
"$BT/apksigner" verify eira.apk
rm -f eira.p12 aligned.apk
echo "Signed eira.apk"
