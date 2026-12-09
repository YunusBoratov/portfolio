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

# O'ynab ko'rish (Pixel 6, 1080x2400): maydonda bosish (burish),
# chap-o'ngga surish va pastga tez surish (tashlash).
# Uzoqroq o'ynaladi: ovoz pleyerlari to'planib qolib o'yin qotmasligini tekshirish uchun
for i in $(seq 1 60); do
  adb shell input tap 540 1100
  adb shell input swipe 540 1000 $((140 + (i % 8) * 100)) 1000 200
  adb shell input swipe 540 800 540 1700 60
done
sleep 2
adb exec-out screencap -p > smoke/screen2.png
echo "SCREENSHOT2_BEGIN"; base64 -w 100 smoke/screen2.png; echo "SCREENSHOT2_END"
adb logcat -d > smoke/logcat2.txt

if adb shell pidof "$PKG"; then
  echo "APP RUNNING AFTER PLAY"
else
  echo "APP CRASHED DURING PLAY"
  grep -E "FATAL|AndroidRuntime|flutter" -A30 smoke/logcat2.txt | head -120
  exit 1
fi

grep -cE "AudioPlayers|SoundPool" smoke/logcat2.txt || true
grep -E "E AudioPlayers|SoundPool.*(error|fail)" smoke/logcat2.txt | head -20 || true
