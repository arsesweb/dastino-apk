# دستینو — ساخت فایل APK آفلاین (نصب روی گوشی + انتشار در بازار)

این اپ بازی دستینو را **بدون نیاز به اینترنت** اجرا می‌کند (تمرین آفلاین با ربات‌ها).
بخش آنلاین (بازی با حریف واقعی) فقط در نسخه سایت فعال است.

## روش کار (فقط با مرورگر، بدون نصب هیچ برنامه‌ای)

1. ثبت‌نام در گیت‌هاب: https://github.com/signup (اگر حساب داری رد شو)
2. ریپوی جدید: https://github.com/new — مثلا `dastino-apk` — Public — Create repository
3. همه فایل‌ها و پوشه‌های **داخل همین پوشه** (`android`) را آپلود کن: دکمه Add file → Upload files (بکش و رها کن) بعد Commit changes.
   - پوشه بازی (`www`) را هم داخل `app/src/main/assets/` بگذار (در فایل زیپ آماده است).
4. حالا دو فایل ورک‌فلو را دستی بساز (گیت‌هاب فایل نقطه‌دار را از آپلود وب قبول نمی‌کند):
   - Add file → Create new file → اسم: `.github/workflows/build-apk.yml` → محتوای «فایل ۱» پایین را بچسبان → Commit
   - همین کار برای `.github/workflows/build-release.yml` با محتوای «فایل ۲»
5. تب **Actions** را باز کن و فعالش کن.

### نسخه تستی (روی گوشی خودت)
- با هر push، ورک‌فلو **Build APK** خودش اجرا می‌شود (۳ تا ۶ دقیقه).
- وارد اجراشو → پایین صفحه **Artifacts** → `dastino-apk` را دانلود کن → داخلش `app-debug.apk` است.
- بفرست روی گوشی و نصب کن (نصب از منبع ناشناس را تأیید کن).

### نسخه بازار (release با امضای رسمی — بازار نسخه debug را قبول نمی‌کند)
1. تب **Actions** → ورک‌فلو **Build Release APK (for Bazaar)** → دکمه **Run workflow**
2. بعد از اتمام، از Artifacts این دو فایل را دانلود کن:
   - `dastino-release-apk` → همان `app-release.apk` برای آپلود در بازار
   - `release-keystore-KEEP-SAFE` → **کلید امضای رسمی‌ات — گمش نکن!**
3. فایل keystore را یک جای امن نگه دار. برای آپدیت‌های بعدی،
   محتوای base64 آن را در ریپو بگذار: Settings → Secrets → Actions → New secret
   با نام `KEYSTORE_BASE64` (و اگر خواستی `STORE_PASSWORD` و `KEY_PASSWORD` دلخواه؛
   پیش‌فرض هر دو `dastino-release-1` است). از آن به بعد بیلدها با همان امضا ساخته می‌شوند.
4. برای نسخه بعدی بازی: در `app/build.gradle` مقدار `versionCode` را یکی زیاد کن
   (مثلا ۲، ۳...) و `versionName` را عوض کن، بعد دوباره Run workflow.

## انتشار در کافه‌بازار
1. پنل توسعه‌دهندگان بازار → انتشار برنامه جدید → فایل `app-release.apk` را آپلود کن.
2. مشخصات: نام بسته `com.dastino.hokm` — نام: دستینو | حکم آنلاین — دسته: بازی کارتی —
   حداقل اندروید ۷ (API 24)، هدف API 34.
3. آیکون ۵۱۲ (همان لوگوی دستینو)، چند اسکرین‌شات، توضیح و دسته‌بندی را وارد کن.
4. در توضیحات بنویس: برای بازی آفلاین اینترنت لازم نیست؛ بخش آنلاین فقط در نسخه سایت.

## به‌روزرسانی بازی داخل اپ
فایل‌های جدید بازی را جایگزین `app/src/main/assets/www/` کن و push بده تا APK تازه ساخته شود.
(آدرس سایت بازی: https://perchance.org/p62n1rjst6)

---

## فایل ۱: `.github/workflows/build-apk.yml`

```yaml
name: Build APK

on:
  push:
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17

      - name: Install Android SDK packages
        run: |
          export ANDROID_HOME=/usr/local/lib/android/sdk
          export ANDROID_SDK_ROOT=/usr/local/lib/android/sdk
          export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH"
          yes | sdkmanager --licenses > /dev/null || true
          sdkmanager "platforms;android-34" "build-tools;34.0.0" "platform-tools"

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: "8.9"

      - name: Build debug APK
        run: gradle :app:assembleDebug --no-daemon

      - name: Upload APK
        uses: actions/upload-artifact@v4
        with:
          name: dastino-apk
          path: app/build/outputs/apk/debug/app-debug.apk
```

## فایل ۲: `.github/workflows/build-release.yml`

```yaml
name: Build Release APK (for Bazaar)

on:
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17

      - name: Install Android SDK packages
        run: |
          export ANDROID_HOME=/usr/local/lib/android/sdk
          export ANDROID_SDK_ROOT=/usr/local/lib/android/sdk
          export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH"
          yes | sdkmanager --licenses > /dev/null || true
          sdkmanager "platforms;android-34" "build-tools;34.0.0" "platform-tools"

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: "8.9"

      - name: Prepare release keystore
        id: keystore
        run: |
          STOREPASS='${{ secrets.STORE_PASSWORD }}'
          KEYPASS='${{ secrets.KEY_PASSWORD }}'
          if [ -z "$STOREPASS" ]; then STOREPASS='dastino-release-1'; fi
          if [ -z "$KEYPASS" ]; then KEYPASS='dastino-release-1'; fi
          echo "STORE_PASSWORD=$STOREPASS" >> $GITHUB_ENV
          echo "KEY_PASSWORD=$KEYPASS" >> $GITHUB_ENV
          echo "KEY_ALIAS=dastino" >> $GITHUB_ENV
          echo "KEYSTORE_PATH=$GITHUB_WORKSPACE/app/release.keystore" >> $GITHUB_ENV
          if [ -n "${{ secrets.KEYSTORE_BASE64 }}" ]; then
            echo '${{ secrets.KEYSTORE_BASE64 }}' | base64 -d > app/release.keystore
            echo "reused=true" >> $GITHUB_OUTPUT
          else
            keytool -genkeypair -keystore app/release.keystore -alias dastino \
              -keyalg RSA -keysize 2048 -validity 10950 \
              -storepass "$STOREPASS" -keypass "$KEYPASS" \
              -dname "CN=Dastino, OU=Games, O=Dastino, L=Tehran, C=IR"
            echo "reused=false" >> $GITHUB_OUTPUT
          fi

      - name: Build release APK
        run: gradle :app:assembleRelease --no-daemon

      - name: Upload release APK
        uses: actions/upload-artifact@v4
        with:
          name: dastino-release-apk
          path: app/build/outputs/apk/release/app-release.apk

      - name: Upload new keystore (KEEP IT SAFE)
        if: steps.keystore.outputs.reused != 'true'
        uses: actions/upload-artifact@v4
        with:
          name: release-keystore-KEEP-SAFE
          path: app/release.keystore
```
