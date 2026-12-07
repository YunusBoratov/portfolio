import java.util.Properties

plugins {
    id("com.android.application")
}

// Imzo kaliti: android/keystore.properties fayli (gitga qo'shilmaydi) yoki muhit o'zgaruvchilari (GitHub Actions)
val keyProps = Properties().apply {
    val f = rootProject.file("keystore.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}
fun keyProp(name: String, env: String): String? = keyProps.getProperty(name) ?: System.getenv(env)
val storeFilePath = keyProp("storeFile", "ANDROID_KEYSTORE_FILE")

// AdMob identifikatorlari: android/gradle.properties dagi admobAppId va admobRewardedId.
// Hozircha Google'ning rasmiy SINOV identifikatorlari — ular bilan daromad bo'lmaydi.
val admobTestAppId = "ca-app-pub-3940256099942544~3347511713"
val admobTestRewardedId = "ca-app-pub-3940256099942544/5224354917"
val admobAppId = (findProperty("admobAppId") as String?)?.takeIf { it.isNotBlank() } ?: admobTestAppId
val admobRewardedId = (findProperty("admobRewardedId") as String?)?.takeIf { it.isNotBlank() } ?: admobTestRewardedId
if (admobAppId == admobTestAppId) logger.warn("DIQQAT: AdMob sinov identifikatorlari ishlatilmoqda — Play'ga chiqarishdan oldin haqiqiylarini qo'ying (android/gradle.properties).")

android {
    namespace = "uz.oltindala.game"
    compileSdk = 36

    defaultConfig {
        applicationId = "uz.oltindala.game"
        minSdk = 24
        targetSdk = 36
        versionCode = 2
        versionName = "1.1.0"
        manifestPlaceholders["admobAppId"] = admobAppId
        buildConfigField("String", "ADMOB_REWARDED_ID", "\"$admobRewardedId\"")
    }

    signingConfigs {
        if (storeFilePath != null) {
            create("release") {
                storeFile = rootProject.file(storeFilePath)
                storePassword = keyProp("storePassword", "ANDROID_KEYSTORE_PASSWORD")
                keyAlias = keyProp("keyAlias", "ANDROID_KEY_ALIAS")
                keyPassword = keyProp("keyPassword", "ANDROID_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            if (storeFilePath != null) signingConfig = signingConfigs.getByName("release")
        }
    }

    buildFeatures {
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    // O'yinning o'zi ../ferma papkasidan olinadi — veb va ilova bitta manbadan
    sourceSets {
        getByName("main") {
            assets.directories.add("../../ferma")
        }
    }
}

dependencies {
    implementation("androidx.webkit:webkit:1.18.0")
    implementation("com.google.android.gms:play-services-ads:25.5.0")
    implementation("com.google.android.ump:user-messaging-platform:3.2.0")
}
