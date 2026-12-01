# FullTech — Plataforma E-Commerce Full Stack

Aplicación web Full Stack de tienda tecnológica con arquitectura desacoplada compuesta por una API REST en Node.js/Express con MongoDB, una tienda cliente en Next.js y un panel de administración en Angular 16.

## Estructura del Proyecto

```text
FullTech/
├── backend/          # API REST (Node.js, Express, TypeScript, Mongoose, JWT, CORS)
├── frontend/         # Tienda Cliente (Next.js App Router, React, TypeScript, Tailwind CSS)
└── frontend-angular/ # Panel Administrador (Angular 16, TypeScript, HttpClient, FormsModule)
```

## Funcionalidades

* **Tienda Cliente (`frontend` — Puerto 3001)**:
  * Listado de productos desde `/api/products`.
  * Carrito de compras en `localStorage` con control de cantidades y cálculo de total.
  * Creación de pedidos (`POST /api/orders`), actualización de lista y eliminación de pedidos (`DELETE /api/orders/:id`).
* **Panel Administrador (`frontend-angular` — Puerto 4200)**:
  * CRUD de productos (`GET`, `POST`, `PUT`, `DELETE` en `/api/products`).
  * Gestión de pedidos (`GET /api/orders`, `PATCH /api/orders/:id` para marcar como `completado` o `cancelado` y `DELETE /api/orders/:id`), ocultando en la vista admin los pedidos ya completados o cancelados.
* **Backend API (`backend` — Puerto 3000)**:
  * Conexión a MongoDB mediante Mongoose.
  * Configuración dinámica de CORS con `FRONTEND_URLS`.
  * Rutas de productos, pedidos y autenticación.

## Variables de Entorno

### Backend (`backend/.env`)

```env
PORT=3000
HOST=0.0.0.0
MONGO_URI=tu_cadena_de_conexion_mongodb
JWT_SECRET=tu_clave_secreta
FRONTEND_URLS=http://localhost:4200,[http://127.0.0.1:4200](http://127.0.0.1:4200),http://localhost:3001,[http://127.0.0.1:3001](http://127.0.0.1:3001)
```

### Frontend Tienda (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL=[http://127.0.0.1:3000/api](http://127.0.0.1:3000/api)
```

### Frontend Admin (`frontend-angular/src/environments/`)

`environment.development.ts`:

```ts
export const environment = {
  production: false,
  apiUrl: '[http://127.0.0.1:3000/api](http://127.0.0.1:3000/api)'
};
```

`environment.ts`:

```ts
export const environment = {
  production: true,
  apiUrl: '[https://TU-BACKEND-EN-LA-NUBE.onrender.com/api](https://TU-BACKEND-EN-LA-NUBE.onrender.com/api)'
};
```

## Ejecución en Local

### 1. Backend (`http://127.0.0.1:3000`)

```bash
cd backend
npm install
npm run dev
```

### 2. Frontend Tienda (`http://localhost:3001`)

```bash
cd frontend
npm install
npm run dev -- -p 3001
```

### 3. Frontend Admin (`http://localhost:4200`)

```bash
cd frontend-angular
npm install
npx ng serve --port 4200
```

## Despliegue en la Nube

1. Sube el proyecto a un repositorio de GitHub.
2. Despliega `backend` en Render configurando `MONGO_URI`, `JWT_SECRET` y `FRONTEND_URLS` con las URLs públicas de ambos frontends.
3. Despliega `frontend` y `frontend-angular` en Vercel apuntando a la URL pública del backend.