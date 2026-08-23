# MoiaxCusas

Marketplace full-stack com loja cliente, painel de administração, API REST e base de dados relacional.

## Arrancar

```bash
docker compose up --build
```

## Serviços

| Serviço    | Tecnologia                  | Porta local | Diretório          |
|------------|-----------------------------|-------------|--------------------|
| `db`       | PostgreSQL 16               | `5433`      | —                  |
| `backend`  | Spring Boot 4 / Java 21     | `8090`      | `back-moiaxcusas/` |
| `frontend` | Next.js 16 / React 19       | `3000`      | `clientfrontweb/`  |
| `admin`    | Next.js 16 / React 19       | `3001`      | `adminfrontweb/`   |

## Credenciais de acesso

### Utilizadores de teste (seed)

| Papel         | Email                       | Password   | Notas                        |
|---------------|-----------------------------|------------|------------------------------|
| Administrador | `admin@moiaxcusas.com`      | `password` | Role `ADMIN` — acesso total  |
| Cliente       | `cliente@moiaxcusas.com`    | `password` | Role `CUSTOMER` — loja       |

### PostgreSQL (`db`)

| Parâmetro      | Valor                                          |
|----------------|------------------------------------------------|
| Host           | `localhost`                                    |
| Porta          | `5433` (mapeada de 5432 interno)               |
| Base de dados  | `moiaxcusas`                                   |
| Utilizador     | `moiaxcusas`                                   |
| Password       | `moiaxcusas`                                   |
| URL JDBC       | `jdbc:postgresql://localhost:5433/moiaxcusas`  |

> Dentro da rede Docker o host é `db` e a porta é `5432` (interna).

### Backend (`back-moiaxcusas`)

| Parâmetro        | Valor                    |
|------------------|--------------------------|
| URL base         | `http://localhost:8090`  |
| Porta interna    | `8080`                   |
| Gestão de schema | Flyway (`ddl-auto=validate`) |
| JWT expiration   | 24 h (`86400000 ms`)     |

Variáveis de ambiente Docker:

```env
SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/moiaxcusas
SPRING_DATASOURCE_USERNAME=moiaxcusas
SPRING_DATASOURCE_PASSWORD=moiaxcusas
SERVER_PORT=8090
```

### Frontend — Loja cliente (`clientfrontweb`)

| Parâmetro   | Valor                   |
|-------------|-------------------------|
| URL         | `http://localhost:3000` |
| API backend | `http://localhost:8090` |

Variáveis de ambiente:

```env
API_URL=http://backend:8090
NEXT_PUBLIC_API_URL=http://localhost:8090
```

### Admin — Painel de administração (`adminfrontweb`)

| Parâmetro   | Valor                   |
|-------------|-------------------------|
| URL         | `http://localhost:3001` |
| API backend | `http://localhost:8090` |

Variáveis de ambiente:

```env
API_URL=http://backend:8090
NEXT_PUBLIC_API_URL=http://localhost:8090
PORT=3001
```

## Teste rápido de login

```bash
# Admin
curl -s -X POST http://localhost:8090/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@moiaxcusas.com","password":"password"}'

# Cliente
curl -s -X POST http://localhost:8090/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"cliente@moiaxcusas.com","password":"password"}'

# Listar produtos
curl -s "http://localhost:8090/api/products?page=0&size=12"

# Listar categorias
curl -s "http://localhost:8090/api/categories"
```

## API — Endpoints principais

```
POST   /api/auth/login                            { email, password }
POST   /api/auth/register                         { name, email, password, phone? }

GET    /api/products?page=0&size=12
GET    /api/products/{id}
GET    /api/products/category/{categoryId}
GET    /api/products/{id}/reviews

GET    /api/categories

GET    /api/orders                                (Authorization: Bearer <token>)
GET    /api/orders/{id}                           (Authorization: Bearer <token>)
POST   /api/orders                                (Authorization: Bearer <token>)

GET    /api/users/{userId}/addresses              (Authorization: Bearer <token>)
POST   /api/users/{userId}/addresses              (Authorization: Bearer <token>)
```

## Migração de base de dados (Flyway)

O esquema é gerido exclusivamente pelo Flyway. Os ficheiros estão em `back-moiaxcusas/src/main/resources/db/migration/`:

| Versão | Ficheiro              | Conteúdo                                      |
|--------|-----------------------|-----------------------------------------------|
| V1     | `V1__initial_schema.sql` | Criação das 9 tabelas                      |
| V2     | `V2__seed_data.sql`   | Utilizadores, categorias e produtos de teste  |
| V3     | `V3__seed_images.sql` | Imagens de seed associadas aos produtos       |

Para reiniciar a base de dados a partir do zero:

```bash
docker compose down -v
docker compose up --build
```

## Estrutura

```
moiaxcusas/
├── back-moiaxcusas/      # Spring Boot — API REST
├── clientfrontweb/       # Next.js — Loja cliente
├── adminfrontweb/        # Next.js — Painel admin
└── docker-compose.yml
```

## Entidades da base de dados

`users` · `addresses` · `categories` · `products` · `product_images` · `orders` · `order_items` · `payments` · `reviews`

## Documentação

| Ficheiro | Conteúdo |
|---|---|
| [`dev-notes.md`](./dev-notes.md) | Notas de desenvolvimento: arranque, variáveis de ambiente, autenticação, problemas conhecidos |
| [`TASKS.md`](./TASKS.md) | Quadro de tarefas (Kanban): o que falta antes de ir para produção |
| [`ecommerceStore.md`](./ecommerceStore.md) | Proposta de arquitetura e plano de implementação em produção (Vercel + AWS) — documento de apresentação a cliente |
