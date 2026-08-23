# MoiaxCusas — Notas de Desenvolvimento

## Arquitectura

Monorepo com 4 serviços Docker:

| Serviço | Pasta | Porta |
|---|---|---|
| PostgreSQL | — | 5433 (host) / 5432 (interno) |
| Backend Spring Boot | `back-moiaxcusas/` | 8090 |
| Storefront cliente | `clientfrontweb/` | 3000 |
| Admin dashboard | `adminfrontweb/` | 3001 |

---

## Produção — plano de deployment

Plano completo (com diagrama, custos e alternativa Kubernetes) em [`ecommerceStore.md`](./ecommerceStore.md). Resumo:

| Componente | Destino | Domínio |
|---|---|---|
| `clientfrontweb` | Vercel | `moiaxcusas.com` |
| `adminfrontweb` | Vercel | `admin.moiaxcusas.com` |
| `back-moiaxcusas` | AWS Lightsail (contentor) | `api.moiaxcusas.com` |
| PostgreSQL | AWS Lightsail Managed Database | — |
| Imagens de produto | Amazon S3 + CloudFront (substitui o volume `uploads_data`) | — |

Migrar para AWS EKS só faz sentido quando houver métricas reais de tráfego que justifiquem auto-scaling e alta disponibilidade — a imagem Docker do backend já corre sem alterações em qualquer um dos dois ambientes. Lista de tarefas de lançamento (pagamento real, faturação, deploy) está em [`TASKS.md`](./TASKS.md#-a-fazer) → secção "Lançamento em produção".

---

## Arranque

```bash
# detecta IP local, gera .env, arranca com rebuild
./start.sh

# com reset da base de dados (Flyway recorre tudo do zero)
./start.sh -v
```

O script escreve `HOST_IP=<ip>` em `.env`. O Docker Compose lê essa variável para configurar `NEXT_PUBLIC_API_URL` nos builds dos frontends e as origens CORS no backend.

**Se o IP da máquina mudar:** correr `./start.sh` de novo faz rebuild com o novo IP.

---

## Credenciais de seed

| Email | Password | Role |
|---|---|---|
| `admin@moiaxcusas.com` | `password` | ADMIN |
| `cliente@moiaxcusas.com` | `password` | CUSTOMER |

Hash BCrypt correcto para `"password"`:
```
$2b$10$mGFc.GOpxT1OqYKe3nVbkuRv.CneA134dWFgpkMq.0089r2ZOYU82
```

---

## Flyway — Regras

- **Nunca criar V4+ para corrigir dados de migrations anteriores.** Editar o ficheiro original directamente e fazer reset do volume.
- Reset: `docker compose down -v && docker compose up -d --build`
- Migrations actuais: `V1__initial_schema.sql` → `V2__seed_data.sql` → `V3__seed_images.sql`

---

## Variáveis de ambiente

### Backend (runtime)
| Variável | Descrição |
|---|---|
| `SPRING_DATASOURCE_URL` | URL JDBC da base de dados |
| `SERVER_PORT` | Porta do servidor (8090) |
| `APP_UPLOAD_DIR` | Directório de uploads (`/app/uploads`) |
| `APP_CORS_EXTRA_ORIGINS` | Origens CORS adicionais, separadas por vírgula |

### Frontends
| Variável | Onde | Descrição |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | **Build ARG** | URL do backend vista pelo browser (usa IP local) |
| `API_URL` | Runtime env | URL do backend vista pelo servidor Next.js (usa nome Docker `backend`) |

> `NEXT_PUBLIC_*` é gravado no bundle durante `npm run build` — tem de ser passado como `build.args` no docker-compose, não apenas como `environment`.

---

## Imagens de produto

As imagens de seed estão em `back-moiaxcusas/src/main/resources/seed-images/` e são copiadas para o volume `/app/uploads` pelo `docker-entrypoint.sh` antes de o JAR arrancar (apenas se o ficheiro ainda não existir).

Upload de novas imagens: `POST /api/products/{id}/images` (multipart). Ficheiros guardados em `/app/uploads/{uuid}.{ext}`. URL armazenada na BD como `/uploads/{filename}`.

**Processamento no admin:** antes de enviar ao backend, a Server Action `uploadProductImage` passa o ficheiro pelo **Sharp** (Node.js) — redimensiona para máx 800×800 px (sem ampliar) e converte para WebP com qualidade 82. O limite do body das Server Actions está em `2 MB` (`adminfrontweb/next.config.ts → serverActions.bodySizeLimit`).

Sharp precisa de binários nativos copiados explicitamente no Dockerfile do admin:
```dockerfile
COPY --from=builder /app/node_modules/sharp ./node_modules/sharp
COPY --from=builder /app/node_modules/@img ./node_modules/@img
```

---

## Autenticação — como funciona

### Token JWT (cookie `token`)
- `httpOnly: true` — invisível ao JavaScript do browser.
- Definido em login/registo pela Server Action (`app/actions/auth.ts`).
- Lido apenas em Server Components e Server Actions via `cookies()` do `next/headers`.

### Perfil do utilizador (`/api/auth/me`)
Não existe cookie `user-info`. Para saber quem está autenticado:

```typescript
// Server Component ou Server Action
import { getMe } from '@/lib/api'
const me = await getMe() // { email, name, role, userId } | null
```

`getMe()` faz `GET /api/auth/me` com o token. A função existe em `clientfrontweb/lib/api.ts` e `adminfrontweb/lib/api.ts`.

**Porquê:** um cookie `httpOnly: false` com `userId` e `role` estava exposto a XSS. O endpoint `/api/auth/me` lê os dados da BD via token e garante que os dados são sempre actuais.

### Admin proxy — verificação de role sem HTTP
O proxy do admin (`adminfrontweb/proxy.ts`) corre no Edge Runtime antes de qualquer fetch. Para verificar o role sem chamar o backend, decodifica o payload JWT (segmento base64url do meio) e lê o campo `role`:

```typescript
function getRoleFromToken(token: string): string | null {
  try {
    const payload = token.split('.')[1]
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
    return decoded.role ?? null
  } catch { return null }
}
```

A assinatura do token é verificada pelo backend em todas as chamadas autenticadas.

---

## Páginas da conta do cliente (`/conta`)

Layout com sidebar persistente (`ContaSidebar.tsx`) — auth check feito uma vez no `layout.tsx`.

| Rota | Descrição |
|---|---|
| `/conta` | Tabela de encomendas com paginação (`?page=N`) |
| `/conta/pedidos` | Redireciona para `/conta` |
| `/conta/pedidos/[id]` | Detalhe de uma encomenda (itens, total, estado, pagamento) |
| `/conta/moradas` | Gestão de moradas (listar, adicionar, remover) |
| `/conta/perfil` | Editar nome/telefone e alterar password |

Sidebar nav definida no array `NAV` em `clientfrontweb/app/conta/ContaSidebar.tsx` — adicionar itens futuros aí.

---

## Problemas conhecidos e soluções

### LazyInitializationException
**Causa:** `spring.jpa.open-in-view=false` fecha a sessão Hibernate antes de `toResponse()` aceder a associações LAZY.  
**Solução:** `@Transactional(readOnly = true)` em todos os métodos de leitura dos services.

---

### Login retorna 500 em vez de 401
**Causa:** `GlobalExceptionHandler` não tratava `BadCredentialsException` explicitamente — caía no handler genérico que retornava 500.  
**Solução:** Handler específico:
```java
@ExceptionHandler(BadCredentialsException.class)
public ResponseEntity<...> handleBadCredentials(BadCredentialsException ex) {
    return response(HttpStatus.UNAUTHORIZED, "Email ou password incorretos");
}
```

---

### ECONNREFUSED ao chamar o backend a partir do servidor Next.js
**Causa:** `process.env.API_URL` não estava disponível em build time — webpack substitui a referência por `undefined`, o fallback `http://localhost:8090` entra em acção, e dentro do container `localhost` não é o backend.  
**Solução:** Passar `API_URL=http://backend:8090` como `ARG` no Dockerfile antes do `npm run build`, além de variável de ambiente em runtime.

---

### CORS 403 no checkout
**Causas:**
1. `NEXT_PUBLIC_API_URL` estava baked como `localhost:8080` (porta errada) — corrigido para 8090 e passado como build ARG.
2. O browser não consegue ler cookies `httpOnly` para incluir o token em chamadas directas.

**Solução:** Mover chamadas autenticadas do cliente para Server Actions que correm no servidor e lêem o cookie via `cookies()` do `next/headers`.

---

### `onClick` em Server Component
**Causa:** Componentes de servidor não podem ter handlers de eventos.  
**Solução:** Extrair o botão com `onClick` para um componente separado com `'use client'` (ex: `DeleteButton.tsx`).

---

### Status de encomenda não actualiza (500)
**Causa:** A Server Action enviava `status` no body como JSON, mas o endpoint Spring esperava `@RequestParam` na query string.  
**Solução:**
```typescript
// errado
body: JSON.stringify({ status })

// correcto
fetch(`/api/orders/${id}/status?status=${encodeURIComponent(status)}`, { method: 'PUT' })
```

---

### `clientfrontweb/` e `adminfrontweb/` não entravam no git
**Causa:** `create-next-app` corre `git init` automaticamente, criando `.git/` dentro de cada pasta. O repo raiz ignorava-as por serem repositórios aninhados.  
**Solução:** `rm -rf clientfrontweb/.git adminfrontweb/.git` e `git add` a partir da raiz.

---

## Notas de arquitectura Next.js 16

- `params` e `searchParams` são Promises — usar `await params` ou `.then()`.
- `cookies()` é assíncrono — `await cookies()`.
- Server Components por defeito; `'use client'` apenas quando necessário (event handlers, hooks, browser APIs).
- `rewrites()` em `next.config.ts` é avaliado em **build time** — variáveis de ambiente têm de estar disponíveis durante o build.
- Cookies `httpOnly` não são acessíveis em JavaScript do browser — chamadas autenticadas do lado do cliente têm de passar por Server Actions.
- Tailwind v4: `@import "tailwindcss"` e `@theme inline {}` — sem `tailwind.config.js`.

---

## Auto-refresh dos dados

As páginas da conta do cliente (`/conta`) e o dashboard do admin atualizam os dados automaticamente usando `router.refresh()` — re-executa os Server Components sem reload completo da página.

**Componente:** `app/components/AutoRefresh.tsx` (existe em ambos os frontends)  
**Configuração:** constante `REFRESH_MS` no topo de cada layout que o usa

| Ficheiro | Constante | Valor actual |
|---|---|---|
| `clientfrontweb/app/conta/layout.tsx` | `REFRESH_MS` | 5000 ms (teste) |
| `adminfrontweb/app/dashboard/layout.tsx` | `REFRESH_MS` | 5000 ms (teste) |

> **TODO antes de produção:** mudar `REFRESH_MS` para `30000` (30 s) ou `15000` (15 s) em ambos os ficheiros. O valor actual de 5 s foi definido para facilitar testes.

---

## Git

- Monorepo único — todos os serviços no mesmo repositório.
- Nunca fazer `git push` automaticamente — é responsabilidade do developer.
- Commits organizados por timeline lógica de features, não cronológica.
