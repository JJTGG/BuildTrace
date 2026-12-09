
#!/usr/bin/env bash
set -Eeuo pipefail

APK_PATH="$RUNNER_TEMP/buildtrace-android/app-release.apk"
DIAGNOSTICS_DIR="$RUNNER_TEMP/buildtrace-android-runtime"
UI_XML_PATH="$DIAGNOSTICS_DIR/window.xml"
SCREENSHOT_PATH="$DIAGNOSTICS_DIR/simulator.png"
LOGCAT_PATH="$DIAGNOSTICS_DIR/logcat.txt"
BUNDLE_CHECK_PATH="$DIAGNOSTICS_DIR/index.android.bundle"

mkdir -p "$DIAGNOSTICS_DIR"

capture_diagnostics() {
  local exit_code=$?
  trap - EXIT

  if [[ "$exit_code" -ne 0 ]]; then
    adb logcat -d -t 1500 > "$LOGCAT_PATH" 2>&1 || true
    adb exec-out screencap -p > "$SCREENSHOT_PATH" 2>/dev/null || true
    adb pull /sdcard/buildtrace-window.xml "$UI_XML_PATH" >/dev/null 2>&1 || true
  fi

  exit "$exit_code"
}
trap capture_diagnostics EXIT

test -s "$APK_PATH"

if ! unzip -p "$APK_PATH" assets/index.android.bundle > "$BUNDLE_CHECK_PATH"; then
  echo "Could not extract assets/index.android.bundle from the Android Release APK." >&2
  exit 1
fi

if [[ ! -s "$BUNDLE_CHECK_PATH" ]]; then
  echo "The Android Release APK contains no usable JavaScript bundle." >&2
  exit 1
fi

echo "Embedded Android JavaScript bundle verified ($(stat -c%s "$BUNDLE_CHECK_PATH") bytes)."
rm -f "$BUNDLE_CHECK_PATH"

ANDROID_SDK_ROOT="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"

if [[ -z "$ANDROID_SDK_ROOT" || ! -d "$ANDROID_SDK_ROOT/build-tools" ]]; then
  echo "Android SDK build-tools directory was not found." >&2
  exit 1
fi

AAPT="$(find "$ANDROID_SDK_ROOT/build-tools" -type f -name aapt -print 2>/dev/null | sort -V | tail -n 1)"

if [[ -z "$AAPT" || ! -x "$AAPT" ]]; then
  echo "Could not locate an executable aapt binary in the installed Android Build Tools." >&2
  find "$ANDROID_SDK_ROOT/build-tools" -maxdepth 2 -type f -print >&2 || true
  exit 1
fi

BADGING_OUTPUT="$("$AAPT" dump badging "$APK_PATH")"

PACKAGE_ID="$(printf '%s\n' "$BADGING_OUTPUT" | awk -F"'" '/^package: name=/ { package_id=$2 } END { print package_id }')"
LAUNCH_ACTIVITY="$(printf '%s\n' "$BADGING_OUTPUT" | awk -F"'" '/^launchable-activity: name=/ { activity=$2 } END { print activity }')"

if [[ -z "$PACKAGE_ID" || -z "$LAUNCH_ACTIVITY" ]]; then
  echo "Could not identify the Android package ID or launcher activity from the APK manifest." >&2
  printf '%s\n' "$BADGING_OUTPUT" >&2
  exit 1
fi

echo "Installing Android package: $PACKAGE_ID"
adb install -r "$APK_PATH"

START_OUTPUT="$(adb shell am start -W -n "$PACKAGE_ID/$LAUNCH_ACTIVITY")"
printf '%s\n' "$START_OUTPUT"

if ! grep -Fq "Status: ok" <<< "$START_OUTPUT"; then
  echo "Android Activity Manager did not confirm a successful activity launch." >&2
  exit 1
fi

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

  if [[ -s "$UI_XML_PATH" ]] &&
     grep -Fq 'BuildTrace' "$UI_XML_PATH" &&
     grep -Fq 'Phase 0 native workspace compatibility validation' "$UI_XML_PATH"; then
    UI_FOUND=true
    break
  fi

  sleep 1
done

if [[ "$UI_FOUND" != true ]]; then
  echo "The expected BuildTrace application screen was not found in the Android UI hierarchy." >&2
  cat "$UI_XML_PATH" 2>/dev/null || true
  exit 1
fi

adb shell pidof "$PACKAGE_ID" >/dev/null
adb exec-out screencap -p > "$SCREENSHOT_PATH"
test -s "$SCREENSHOT_PATH"
adb logcat -d -t 1500 > "$LOGCAT_PATH"

echo "Android Release app remained running (PID: $APP_PID)."
echo "BuildTrace title and compatibility description confirmed in the UI hierarchy."
