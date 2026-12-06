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

android {
    namespace = "uz.oltindala.game"
    compileSdk = 36

    defaultConfig {
        applicationId = "uz.oltindala.game"
        minSdk = 24
        targetSdk = 36
        versionCode = 1
        versionName = "1.0.0"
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
}
