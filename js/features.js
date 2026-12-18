// Eklenti bayrakları. Beğenmediğin bir eklentiyi false yap (ya da feat-*.js dosyasını sil): sayfanın geri kalanı aynen çalışır.
export const FEATURES = {
  challenges: true,   // Bir gün → "Kendi gününü kur" meydan okumaları (feat-challenges.js)
  shadow: true,       // 4. sekme: Gölge dedektifi (feat-shadow.js)
  certificate: true,  // Albüm tamamlanınca isimli sertifika (feat-certificate.js)
  tour: true,         // Üstte "Tur" düğmesi + ilk ziyaret teklifi: siteyi gezdiren rehber (feat-tour.js, motor tour.js)
  lessons: true,     // Albümün üstünde "Ders yolu": 30 soruluk oyun tahtası (feat-lessons.js, sorular quiz-data.js)
  admin: true,        // Gizli yönetici paneli: adresin sonuna #admin (feat-admin.js; şifre dosyanın başında)
};
