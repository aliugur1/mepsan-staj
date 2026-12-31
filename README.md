# MEPSAN

**Türkçe** | [English](README.en.md)

Akaryakıt istasyonu yönetim paneli: pompa, müşteri ve satış takibi.

[![MEPSAN tanıtım videosu](docs/tanitim.gif)](docs/mepsan-tanitim.mp4)

Tam videoyu izlemek için görsele tıkla: [mepsan-tanitim.mp4](docs/mepsan-tanitim.mp4) (39 saniye).

## Proje hakkında

Bu paneli Mepsan'daki 1 aylık stajımda geliştirdim. Proje bana staj çalışması olarak verildi: bir akaryakıt istasyonunun pompalarını, müşterilerini ve satışlarını tek ekrandan yönetmek.

Bir ayın sonunda ortaya veritabanından arayüze kadar çalışan bir uygulama çıktı. Rol bazlı yetkilendirme, satış ve ciro grafikleri, arıza ve bakım takibi ile Türkçe ve İngilizce arayüz içeriyor.

> **Not:** Bu bir staj projesidir. Mepsan'ın resmi ürünü değildir ve şirket tarafından kullanılmamaktadır.

## Ekran görüntüleri

Görüntülerdeki müşteri ve satış verileri örnektir.

| | |
| --- | --- |
| **Kontrol paneli**<br>![Kontrol paneli](docs/ekran/tr/panel.webp) | **Yakıt ve pompa durumu dağılımı**<br>![Yakıt ve pompa durumu dağılımı](docs/ekran/tr/panel-grafikler.webp) |
| **Pompalar**<br>![Pompalar](docs/ekran/tr/pompalar.webp) | **Pompa detayı**<br>![Pompa detayı](docs/ekran/tr/pompa-detay.webp) |
| **Satış ekleme**<br>![Satış ekleme](docs/ekran/tr/satis-ekle.webp) | **Arızalı pompa**<br>![Arızalı pompa](docs/ekran/tr/arizali-pompa.webp) |
| **Müşteriler**<br>![Müşteriler](docs/ekran/tr/musteriler.webp) | **Müşteri detayı**<br>![Müşteri detayı](docs/ekran/tr/musteri-detay.webp) |

<details>
<summary>Diğer ekranlar</summary>

| | |
| --- | --- |
| **Giriş**<br>![Giriş](docs/ekran/tr/giris.webp) | **Kayıt**<br>![Kayıt](docs/ekran/tr/kayit.webp) |
| **Son satışlar**<br>![Son satışlar](docs/ekran/tr/panel-son-satislar.webp) | **Yeni müşteri**<br>![Yeni müşteri](docs/ekran/tr/yeni-musteri.webp) |
| **Müşteri güncelleme**<br>![Müşteri güncelleme](docs/ekran/tr/musteri-guncelle.webp) | **Profil**<br>![Profil](docs/ekran/tr/profil.webp) |
| **Şifre değiştirme**<br>![Şifre değiştirme](docs/ekran/tr/sifre.webp) | |

<img src="docs/ekran/tr/mobil-panel.webp" width="280" alt="Telefonda kontrol paneli">

</details>

## Proje yapısı

| Klasör | İçerik |
| --- | --- |
| `backend/` | Express 5 + Prisma 7 + PostgreSQL API |
| `frontend/` | React 19 + Vite arayüzü |
| `docs/` | Tanıtım videosu ve ekran görüntüleri |
| `arsiv/mongodb-backend/` | Eski Express + MongoDB iskeleti, uygulama tarafından kullanılmaz |

## Gereksinimler

- Node.js 22.12 veya üzeri
- PostgreSQL 16 (Docker ile ya da bilgisayarında kurulu)

## Kurulum

### 1. Veritabanı

Docker ile:

```bash
cd backend
docker compose up -d postgres
```

Bu komut PostgreSQL'i `51214` portunda açar. Kendi PostgreSQL kurulumunu kullanıyorsan bu adımı atla.

### 2. Backend

```bash
cd backend
npm ci
cp .env.example .env
```

`backend/.env` dosyasını düzenle:

- `DATABASE_URL`: Docker kullanıyorsan portu `51214` yap:
  `postgresql://postgres:postgres@localhost:51214/mepsan?schema=public`
- `JWT_SECRET`: rastgele bir değer yaz. Üretmek için:
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

Ardından tabloları oluştur, örnek veriyi yükle ve sunucuyu başlat:

```bash
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

API `http://localhost:3000` adresinde çalışır. `db seed` boş veritabanında bir kez çalıştırılır; 20 pompa ve bir demo yönetici ekler:

- E-posta: `admin@mepsan-demo.com`
- Şifre: `Admin123!`

Bu hesap yalnızca yerel geliştirme içindir, canlı ortamda seed çalıştırma.

### 3. Frontend

Yeni bir terminalde:

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev
```

Arayüz `http://localhost:5173` adresinde açılır.

## Ortam değişkenleri

| Dosya | Değişken | Açıklama |
| --- | --- | --- |
| `backend/.env` | `PORT` | API portu (varsayılan 3000) |
| `backend/.env` | `DATABASE_URL` | PostgreSQL bağlantı adresi (zorunlu) |
| `backend/.env` | `JWT_SECRET` | Token imzalama anahtarı (zorunlu) |
| `backend/.env` | `JWT_EXPIRES_IN` | Token süresi (varsayılan 8h) |
| `backend/.env` | `BCRYPT_SALT_ROUNDS` | Şifre hash maliyeti (varsayılan 10) |
| `backend/.env` | `LOGIN_RATE_LIMIT_MAX`, `LOGIN_RATE_LIMIT_WINDOW_MIN` | Giriş deneme sınırı (varsayılan 15 dakikada 5) |
| `backend/.env` | `CORS_ORIGIN` | İzin verilen adresler, virgülle ayrılır (boşsa hepsi) |
| `frontend/.env` | `VITE_API_URL` | Backend adresi (zorunlu) |

`.env` dosyaları commit edilmez.

## Roller

Kayıt ekranından açılan hesaplar `USER` rolündedir ve verileri yalnızca görüntüler. Satış ekleme, müşteri ekleme, güncelleme, silme ve pompa durumu değiştirme `ADMIN` rolü ister.

## Satış ekleme

Pompa detay ekranındaki **Satış Ekle** düğmesiyle ya da `POST /api/sales` ile yapılır:

```json
{ "pumpId": "...", "liter": 25.5, "paymentType": "CASH", "customerId": "...", "plateNumber": "68AA123" }
```

`customerId` ve `plateNumber` isteğe bağlıdır. Ödeme türleri: `CASH`, `CREDIT_CARD`, `ON_ACCOUNT`, `FLEET_CARD`. Yakıt türü, birim fiyat ve tutar pompadan hesaplanır; pompa aktif olmalıdır.

## Geçmiş

Bu repo, `backend-postresql` (`ugur-user` dalı), `stajyer-fronted` (`ugur-format2` dalı) ve `mepsan-backend` (`ugur-backend` dalı) repolarının commit geçmişi korunarak `git subtree` ile birleştirilmesiyle oluşturuldu.
