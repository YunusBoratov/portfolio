#!/usr/bin/env bash
# APK'ni emulyatorga o'rnatib ishga tushiradi, ekran rasmi va loglarni saqlaydi.
set -x
APK=blokky/build/app/outputs/flutter-apk/app-release.apk
PKG=com.blokkygames.blokky
mkdir -p smoke

adb install -r "$APK"
adb logcat -c
adb shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1
sleep 30
adb exec-out screencap -p > smoke/screen.png
adb shell wm size > smoke/wm_size.txt
adb logcat -d > smoke/logcat.txt
echo "SCREENSHOT_BEGIN"; base64 -w 100 smoke/screen.png; echo "SCREENSHOT_END"

if adb shell pidof "$PKG"; then
  echo "APP RUNNING"
else
  echo "APP NOT RUNNING"
  grep -E "FATAL|AndroidRuntime|flutter" -A30 smoke/logcat.txt | head -120
  exit 1
fi
