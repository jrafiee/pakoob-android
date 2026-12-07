# پاکوب — اپ اندروید (Capacitor)

همان برنامهٔ وب داخل یک اپ اندروید اجرا می‌شود (WebView). همهٔ امکانات (نقشه، ناوبری، آفلاین، IndexedDB) بدون تغییر کار می‌کند.

## ساخت APK

### راه ۱ — بدون نصب Android Studio (GitHub Actions)
1. پروژه را روی GitHub بگذارید.
2. `sh set-domain.sh example.com` را یک‌بار اجرا کنید (hostname اپ را هم تنظیم می‌کند: `app.example.com`).
3. در تب Actions گزینهٔ **Build Android APK → Run workflow**.
4. فایل `app-debug.apk` را از Artifacts دانلود و روی گوشی نصب کنید.

### راه ۲ — روی کامپیوتر خودتان
نیاز: Node 20، JDK 17، Android Studio (SDK).
```
sh download-vendor.sh      # یک‌بار
npm install
npm run android:add        # یک‌بار: ساخت پوشهٔ android + مجوزها
npm run android:open       # کپی وب به اپ و باز کردن Android Studio
```
بعد از هر تغییر در وب: `npm run sync` (و بالا بردن `VERSION` در `sw.js`).

## انتشار (Play Store / نسخهٔ نهایی)
Android Studio ← Build ← Generate Signed Bundle / APK. فایل keystore را نگه دارید و در git نگذارید.
اگر پلی‌استور targetSdk جدیدتر خواست: `npx cap migrate`.

## آیکون
یک تصویر ۱۰۲۴×۱۰۲۴ در `assets/icon-only.png` بگذارید و `npm run assets` را بزنید.

## چه چیزی در حالت اندروید فرق می‌کند؟
- دکمهٔ Back: بستن پنجره‌ها ← رفتن به خانه ← دوبار Back = خروج.
- «دانلود فایل GPX» ← منوی اشتراک‌گذاری اندروید (ذخیره در Files/Drive یا ارسال).
- دکمهٔ «نصب برنامه» مخفی است.
- نوار وضعیت به رنگ هدر برنامه است.
- مجوز موقعیت مکانی از اندروید پرسیده می‌شود.

## نکته‌ها / محدودیت‌ها
- موقعیت‌یابی فقط وقتی اپ روی صفحه است کار می‌کند (حالت جیب: صفحه روشن و سیاه). ردیابی با صفحهٔ خاموش نیاز به Foreground Service دارد.
- «قفل خاموشی صفحه» از `navigator.wakeLock` خود WebView استفاده می‌کند؛ روی گوشی واقعی تست کنید.
- انتخاب از دفترچه تلفن در WebView پشتیبانی نمی‌شود؛ شماره دستی وارد می‌شود (ارسال پیامک کار می‌کند).
- سرور OSM درخواست‌های بدون Referer شناخته‌شده را ممکن است رد کند؛ برای همین hostname اپ به دامنهٔ شما تنظیم شده (`app.YOUR-DOMAIN.com`). اگر کاشی‌ها نیامد، لایهٔ ماهواره/توپو را امتحان کنید.
- با هر نسخهٔ جدید `VERSION` در `sw.js` را بالا ببرید تا کش قدیمی استفاده نشود.
