"""`flutter create` yaratgan android/app/build.gradle.kts ga release imzolash sozlamasini qo'shadi.

Kalit BLOKKY_KEYSTORE_PATH va BLOKKY_KEYSTORE_PASSWORD muhit o'zgaruvchilaridan olinadi.
Ular bo'lmasa, build debug kalit bilan imzolanadi (telefonda sinash uchun yetarli,
lekin Play Market qabul qilmaydi).
"""
import sys

path = sys.argv[1]
s = open(path, encoding='utf-8').read()

old_cfg = 'signingConfig = signingConfigs.getByName("debug")'
assert s.count(old_cfg) == 1, 'build.gradle.kts: debug signingConfig qatori topilmadi'
s = s.replace(old_cfg, 'signingConfig = signingConfigs.getByName(\n'
              '                if (System.getenv("BLOKKY_KEYSTORE_PATH") != null) "release" else "debug")')

anchor = '    buildTypes {'
assert s.count(anchor) == 1, 'build.gradle.kts: buildTypes bloki topilmadi'
s = s.replace(anchor, '''    signingConfigs {
        create("release") {
            val ks = System.getenv("BLOKKY_KEYSTORE_PATH")
            if (ks != null) {
                storeFile = file(ks)
                storePassword = System.getenv("BLOKKY_KEYSTORE_PASSWORD")
                keyAlias = "upload"
                keyPassword = System.getenv("BLOKKY_KEYSTORE_PASSWORD")
            }
        }
    }

''' + anchor)

open(path, 'w', encoding='utf-8').write(s)
print('signing configured')
