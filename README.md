# MEPSAN

Akaryakıt istasyonu yönetim paneli: pompa, müşteri ve satış takibi.

| Klasör | İçerik |
| --- | --- |
| `backend/` | Express 5 + Prisma 7 + PostgreSQL API |
| `frontend/` | React 19 + Vite arayüzü |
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
