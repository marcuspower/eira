#!/usr/bin/env bash
# Signs the release APK with your Eira key (GitHub secret EIRA_SIGNING = "password|base64-of-p12").
# The same key on every build lets each new APK install as an update over the old one.
set -euo pipefail
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
UNSIGNED=android/app/build/outputs/apk/release/app-release-unsigned.apk
"$BT/zipalign" -f -p 4 "$UNSIGNED" aligned.apk

if [ -n "${EIRA_SIGNING:-}" ]; then
  # Drop spaces and line breaks that sneak in when the secret is pasted.
  SIG=$(printf '%s' "$EIRA_SIGNING" | tr -d '[:space:]')
  # The password is letters and digits only; drop invisible characters (e.g. a copied BOM).
  PW=$(printf '%s' "${SIG%%|*}" | LC_ALL=C tr -cd 'A-Za-z0-9')
  printf '%s' "${SIG#*|}" | base64 -d > eira.p12
  echo "Secret check: length ${#SIG}, password length ${#PW}, key file $(sha256sum eira.p12 | cut -c1-12)"
  # If one stray character was typed into the password while pasting, find the version that opens the key.
  if ! keytool -list -keystore eira.p12 -storetype PKCS12 -storepass "$PW" >/dev/null 2>&1; then
    FOUND=""
    for ((i=0; i<${#PW}; i++)); do
      TRY="${PW:0:i}${PW:i+1}"
      if keytool -list -keystore eira.p12 -storetype PKCS12 -storepass "$TRY" >/dev/null 2>&1; then FOUND="$TRY"; echo "Password fixed (stray character at position $((i+1)))"; break; fi
    done
    [ -n "$FOUND" ] || { echo "::error::The EIRA_SIGNING password does not open the key. Paste the secret again."; exit 1; }
    PW="$FOUND"
  fi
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
