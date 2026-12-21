# Digital Workshop — موقع الخدمات

موقع تعريفي (Static) لبيزنس **Digital Workshop** — منيوهات QR تفاعلية وثلاثية الأبعاد، ومتاجر طلب أونلاين للمطاعم والكافيهات.

## الملفات

```
index.html              الصفحة الرئيسية (عربي RTL)
styles.css              كل التصميم
app.js                  كل السلوك + الإعدادات
logo.png                لوجو الموقع (شريط التنقل)
favicon.png             أيقونة تاب المتصفح (64×64)
apple-touch-icon.png    أيقونة الآيفون (180×180)
og-image.jpg            صورة المشاركة على السوشيال (512×512)
assets/fonts/           خط Cairo مستضاف محليًا (woff2)
netlify.toml            إعدادات النشر والكاش على Netlify
robots.txt              تعليمات محركات البحث
sitemap.xml             خريطة الموقع (بدّل الرابط بالدومين)
```

## تعديل الإعدادات

كل حاجة في أول `app.js` جوه `CONFIG`:

```js
const CONFIG = {
  phoneNumber:         "201203344649",   // رقم الواتساب بالصيغة الدولية بدون +
  ownerWhatsAppNumber: "201203344649",
  web3formsKey:        "YOUR_ACCESS_KEY" // مفتاح web3forms.com
};
```

- **رقم الواتساب**: الصيغة الدولية بدون `+` (مثال: `201203344649`). الرقم نفسه **مش بيظهر** في أي مكان على الموقع — كل الأزرار لينكات `wa.me` مباشرة.
- **Web3Forms**: سجّل مجانًا على [web3forms.com](https://web3forms.com) بالبريد اللي عايز تستقبل عليه طلبات العملاء، وخد الـ Access Key وحطّه مكان `YOUR_ACCESS_KEY`. لو سبتها فاضية، الفورم هيحوّل العميل تلقائيًا على واتساب بدل ما الطلب يضيع.

## تشغيل محلي

افتح `index.html` بالدبل كليك — مفيش أي build أو تثبيت مطلوب.

## النشر

### Netlify (الأسهل)
1. ادخل [app.netlify.com/drop](https://app.netlify.com/drop)
2. اسحب مجلد المشروع كله وارميه في الصفحة
3. خلاص — الموقع أونلاين في ثواني

### GitHub Pages
1. اعمل repo جديد وارفع كل الملفات
2. Settings → Pages → Source: `main` / root
3. الموقع هيبقى على `https://<username>.github.io/<repo>/`

### ربط دومين .com
1. اشتري الدومين من Namecheap / GoDaddy
2. في Netlify: Domain settings → Add custom domain → اكتب الدومين
3. عند المسجّل، ضيف الـ DNS:
   - `A` → `@` → `75.2.60.5`
   - `CNAME` → `www` → `<اسم-موقعك>.netlify.app`
4. SSL بيشتغل أوتوماتيك في دقايق
5. بعد ربط الدومين، بدّل `https://your-domain.com` في `sitemap.xml` و `robots.txt`
