# Inventory Management System

Full-stack inventory project with:
- `back-end`: Laravel 10 + MySQL + Sanctum + Role/Permission
- `front-end`: React + Vite + TypeScript

## Features
- Authentication (`register`, `login`, `logout`, `me`)
- Role and permission management (`admin`, `employee`, custom roles)
- Category CRUD
- Product CRUD
- Dynamic UI by permission (hide actions user cannot do)

## Project Structure
```txt
inventory/
  back-end/
  front-end/
```

## Backend Setup
```bash
cd back-end
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

Default admin:
- Email: `admin@inventory.test`
- Password: `Password123!`

## Frontend Setup
```bash
cd front-end
npm install
npm run dev
```

Frontend env (`front-end/.env.local`):
```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
VITE_GEMINI_API_KEY=
```

## Push to GitHub
```bash
git init
git add .
git commit -m "Initial inventory system"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

