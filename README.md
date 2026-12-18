# Nattu Masala

Full-stack masala & spices storefront starter.

## Stack
- Frontend: React + Vite + Tailwind CSS
- Backend: FastAPI + SQLAlchemy + PostgreSQL
- Media: RustFS (S3-compatible API)
- Admin authentication: JWT
- IDs: UUID; controlled fields use Python enums

## Quick start

### 1. Configure environment
Copy `.env.example` to `.env` and change all passwords/secrets.

```bash
cp .env.example .env
```

On Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

### 2. Start PostgreSQL and RustFS
```bash
docker compose up -d
```
RustFS console/API ports and credentials are configured in `.env`. Create the bucket `masala-images` in the RustFS console if it is not created automatically. The backend also attempts bucket creation at startup.

### 3. Start backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
API docs: http://localhost:8000/docs

The first admin account is created from `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `.env` when the backend starts.

### 4. Start frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Image folders
Upload your own images into the RustFS bucket `masala-images`. Suggested object-key folders:
- `categories/`
- `masala-powders/`
- `spice-blends/`
- `curry-pastes/`
- `podis/`
- `pickles/`
- `recipe-kits/`
- `combos/`

The UI currently uses local placeholder illustrations so the site works before you upload product photos. Replace `image_url` values through the admin API when images are ready.

## API overview
- `GET /api/categories`
- `POST /api/categories` (admin)
- `GET /api/products`
- `GET /api/products/{uuid}`
- `POST /api/products` (admin)
- `PUT /api/products/{uuid}` (admin)
- `DELETE /api/products/{uuid}` (admin)
- `POST /api/orders` (guest checkout)
- `GET /api/orders/{uuid}?phone=...` (order lookup)
- `GET /api/admin/orders` (admin)
- `PATCH /api/admin/orders/{uuid}/status` (admin)
- `POST /api/admin/login`
- `POST /api/admin/images/upload` (admin; RustFS)

## Important production checklist
- Use HTTPS and a strong unique `SECRET_KEY`, database password and RustFS credentials.
- Set `CORS_ORIGINS` to your real frontend domain.
- Put FastAPI and RustFS behind a reverse proxy; do not expose RustFS admin credentials.
- Add rate limiting, backups, email/WhatsApp notifications, audit logs and monitoring before launch.
- This starter intentionally does not collect online payments.
