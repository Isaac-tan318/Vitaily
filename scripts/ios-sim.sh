#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

set -a
if [ -f .env ]; then
  source .env
fi
set +a

SIMULATOR_NAME="${IOS_SIMULATOR_NAME:-iPhone 16e}"
WORKSPACE="ios/Vitaily.xcworkspace"
SCHEME="Vitaily"
DERIVED_DATA_ROOT="${TMPDIR%/}/vitaily-ios-builds"
BUNDLE_ID="${EXPO_PUBLIC_BUNDLE_ID:-com.ttc.vitaily}"
METRO_PORT="${RCT_METRO_PORT:-8081}"

mkdir -p "$DERIVED_DATA_ROOT"
DERIVED_DATA_PATH="$(mktemp -d "$DERIVED_DATA_ROOT/build.XXXXXX")"
APP_PATH="$DERIVED_DATA_PATH/Build/Products/Debug-iphonesimulator/Vitaily.app"

find_simulator_udid() {
  xcrun simctl list devices available | awk -v name="$SIMULATOR_NAME" '
    index($0, name " ") {
      line = $0
      id = ""
      while (match(line, /\(([A-F0-9-]+)\)/)) {
        id = substr(line, RSTART + 1, RLENGTH - 2)
        line = substr(line, RSTART + RLENGTH)
      }
      if (id != "") {
        ids[++count] = id
        if ($0 ~ /\(Booted\)/) {
          booted = id
        }
      }
    }
    END {
      if (booted != "") {
        print booted
      } else if (count > 0) {
        print ids[count]
      }
    }
  '
}

SIMULATOR_UDID="$(find_simulator_udid)"
if [ -z "$SIMULATOR_UDID" ]; then
  echo "Unable to find simulator named '$SIMULATOR_NAME'."
  echo "Available simulators:"
  xcrun simctl list devices available
  exit 1
fi

open -a Simulator >/dev/null 2>&1 || true
xcrun simctl boot "$SIMULATOR_UDID" >/dev/null 2>&1 || true
xcrun simctl bootstatus "$SIMULATOR_UDID" -b

if ! lsof -ti "tcp:$METRO_PORT" >/dev/null 2>&1; then
  echo "Starting Metro on port $METRO_PORT..."
  npx expo start --dev-client --port "$METRO_PORT" >/tmp/vitaily-metro.log 2>&1 &
  sleep 5
fi

echo "Building $SCHEME for $SIMULATOR_NAME..."
xcodebuild \
  -workspace "$WORKSPACE" \
  -scheme "$SCHEME" \
  -configuration Debug \
  -destination "id=$SIMULATOR_UDID" \
  -derivedDataPath "$DERIVED_DATA_PATH" \
  CODE_SIGNING_ALLOWED=NO \
  build

echo "Installing app in simulator..."
xcrun simctl install "$SIMULATOR_UDID" "$APP_PATH"
xcrun simctl launch "$SIMULATOR_UDID" "$BUNDLE_ID"
