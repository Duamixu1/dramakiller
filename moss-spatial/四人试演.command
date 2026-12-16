#!/bin/zsh
# 此入口不会启动其他模拟器、重装应用或重置存档。
set -eu
cd "$(dirname "$0")"
export PATH="$HOME/.local/bin:$HOME/Library/Android/sdk/platform-tools:/opt/homebrew/bin:/usr/local/bin:$PATH"
export ANDROID_SERIAL="${ANDROID_SERIAL:-emulator-5582}"
if ! adb -s "$ANDROID_SERIAL" shell dumpsys package studio.duami.moss 2>/dev/null | grep -q 'versionName=0.8.2'; then
  echo "请连接已装四人试演版的 MOSS 设备。当前目标 $ANDROID_SERIAL"
  exit 1
fi
if ! adb -s "$ANDROID_SERIAL" shell pidof studio.duami.moss >/dev/null; then
  adb -s "$ANDROID_SERIAL" shell am start -n studio.duami.moss/.LaunchActivity
fi
if curl -fsS http://127.0.0.1:4372/ 2>/dev/null | grep -q '群山的乳名 · 四人试演'; then
  open http://127.0.0.1:4372/
  exit 0
fi
if [[ ! -d node_modules/qrcode ]]; then npm ci --ignore-scripts --no-fund --no-audit; fi
echo "请在 PICO 点击「从头试演」。保留本窗口，结束时按 Control+C。"
(sleep 1; open http://127.0.0.1:4372/) &
exec node table.mjs --host
