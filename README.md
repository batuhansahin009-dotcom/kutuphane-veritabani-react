# Üniversite Kütüphane Veritabanı Sistemi

## Proje Hakkında

Bu proje, Türkiye'deki üniversite kütüphanelerinin elektronik veritabanlarını tek bir platform üzerinden görüntülemek amacıyla geliştirilmiştir.

Kullanıcılar üniversite seçerek ilgili veritabanlarını görüntüleyebilir, veritabanı adına göre arama yapabilir ve üniversitelerin kütüphane e-posta adreslerine kolayca ulaşabilir.

Yönetici paneli sayesinde veritabanı ekleme, düzenleme ve silme işlemleri gerçekleştirilebilmektedir.

---

## Kullanılan Teknolojiler

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- FastAPI
- SQLite
- Python

---

## Özellikler

- Üniversite bazlı veritabanı listeleme
- Veritabanı adına göre arama
- Üniversite kütüphane e-posta rehberi
- Yönetici giriş sistemi
- Veritabanı ekleme
- Veritabanı düzenleme
- Veritabanı silme
- Hızlı ve kullanıcı dostu arayüz

---

## Proje Yapısı

```
kutuphane_react_projesi
│
├── backend
│   ├── api.py
│   └── kutuphane_web.db
│
└── frontend
    ├── src
    ├── public
    └── package.json
```

---

## Kurulum

### Backend

```bash
cd backend
pip install fastapi uvicorn
uvicorn api:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## Geliştirici

Batuhan Şahin

Yönetim Bilişim Sistemleri (YBS)

Staj Projesi
