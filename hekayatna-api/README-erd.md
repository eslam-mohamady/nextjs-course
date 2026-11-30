# حكاياتنا (web)

منصة نشر بالعربي: Next.js 16 (JavaScript) + Laravel API.

## تشغيل

```
cp .env.example .env.local
npm install && npm run dev
```

الـ API في فولدر `hekayatna-api` (`php artisan migrate:fresh --seed && php artisan serve`).

## ERD

```mermaid
erDiagram
  users ||--o{ posts : writes
  users ||--o{ comments : writes
  users ||--o{ likes : gives
  users ||--o{ subscriptions : has
  users ||--o{ follows : "follower_id / following_id"
  posts ||--o{ comments : has
  posts ||--o{ likes : gets
  posts }o--o{ tags : "post_tag"
  comments ||--o{ comments : "parent_id"
```

## Routes (api/v1)

| Method | Path | Auth | الوصف |
|---|---|---|---|
| POST | /register | لا | حساب جديد |
| POST | /login | لا | دخول |
| GET | /me | نعم | المستخدم الحالي |
| GET | /posts | لا | الخلاصة (cursor) |
| GET | /posts/{slug} | لا | مقال (المدفوع مقفول لغير المشترك) |
| POST | /posts | نعم | مقال جديد |
| PUT | /posts/{id} | الكاتب | تعديل |
| DELETE | /posts/{id} | الكاتب | حذف |
| GET | /tags | لا | التاجات |
| GET | /authors/popular | لا | أشهر الكتّاب |
