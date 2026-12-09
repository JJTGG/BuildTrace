#!/usr/bin/env bash
set -Eeuo pipefail

APK_PATH="$RUNNER_TEMP/buildtrace-android/app-release.apk"
DIAGNOSTICS_DIR="$RUNNER_TEMP/buildtrace-android-runtime"
UI_XML_PATH="$DIAGNOSTICS_DIR/window.xml"
SCREENSHOT_PATH="$DIAGNOSTICS_DIR/simulator.png"
LOGCAT_PATH="$DIAGNOSTICS_DIR/logcat.txt"
AAPT="$ANDROID_HOME/build-tools/37.0.0/aapt"

mkdir -p "$DIAGNOSTICS_DIR"

capture_diagnostics() {
  local exit_code=$?
  trap - EXIT

  if [[ "$exit_code" -ne 0 ]]; then
    adb logcat -d -t 1500 > "$LOGCAT_PATH" 2>&1 || true
    adb exec-out screencap -p > "$SCREENSHOT_PATH" 2>/dev/null || true
    adb shell test -f /sdcard/buildtrace-window.xml &&
      adb pull /sdcard/buildtrace-window.xml "$UI_XML_PATH" >/dev/null 2>&1 || true
  fi

  exit "$exit_code"
}
trap capture_diagnostics EXIT

test -s "$APK_PATH"
test -x "$AAPT"

if ! unzip -Z1 "$APK_PATH" | grep -Fxq 'assets/index.android.bundle'; then
  echo "The Android Release APK does not contain the embedded JavaScript bundle." >&2
  exit 1
fi

PACKAGE_ID="$("$AAPT" dump badging "$APK_PATH" | sed -nE "s/^package: name='([^']+)'.*/\1/p" | head -n 1)"
if [[ -z "$PACKAGE_ID" ]]; then
  echo "Could not extract the Android application ID from the APK." >&2
  exit 1
fi

echo "Installing Android package: $PACKAGE_ID"
adb install -r "$APK_PATH"
adb shell am force-stop "$PACKAGE_ID"
adb shell monkey -p "$PACKAGE_ID" -c android.intent.category.LAUNCHER 1

APP_PID=""
for attempt in $(seq 1 30); do
  APP_PID="$(adb shell pidof "$PACKAGE_ID" | tr -d '\r' || true)"
  if [[ -n "$APP_PID" ]]; then
    break
  fi
  sleep 1
done

if [[ -z "$APP_PID" ]]; then
  echo "Android app process did not remain running after launch." >&2
  exit 1
fi

UI_FOUND=false
for attempt in $(seq 1 20); do
  adb shell uiautomator dump /sdcard/buildtrace-window.xml >/dev/null 2>&1 || true
  adb pull /sdcard/buildtrace-window.xml "$UI_XML_PATH" >/dev/null 2>&1 || true

  if [[ -s "$UI_XML_PATH" ]] && grep -Fq 'BuildTrace' "$UI_XML_PATH"; then
    UI_FOUND=true
    break
  fi

  sleep 1
done

if [[ "$UI_FOUND" != true ]]; then
  echo "BuildTrace label was not found in the Android UI hierarchy." >&2
  cat "$UI_XML_PATH" 2>/dev/null || true
  exit 1
fi

adb shell pidof "$PACKAGE_ID" >/dev/null
adb exec-out screencap -p > "$SCREENSHOT_PATH"
test -s "$SCREENSHOT_PATH"
adb logcat -d -t 1500 > "$LOGCAT_PATH"

echo "Android Release app remained running (PID: $APP_PID); BuildTrace UI label confirmed."
