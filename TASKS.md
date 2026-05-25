# MoiaxCusas — Task Board

> Formato Kanban: **A Fazer** → **Recomendado** → **Backlog**
> Mover itens entre colunas conforme avançam. Concluídos podem ser marcados com ✅ e arquivados no final do ficheiro.

---

## 🔴 A Fazer
_Necessário antes de considerar a plataforma funcional para utilizadores reais._

### Qualidade & Robustez
- [ ] **Páginas de erro** — criar `not-found.tsx` e `error.tsx` nos dois frontends para rotas inválidas e erros de runtime
- [ ] **Validação de stock no checkout** — verificar disponibilidade antes de confirmar encomenda; devolver erro claro se um item ficou sem stock
- [ ] **Testes do backend** — `src/test/` está vazio; escrever testes unitários nos services e testes de integração nos controllers principais (Auth, Products, Orders)
- [ ] **Rate limiting no login** — proteger `POST /api/auth/login` contra brute force (ex: Spring's `@RateLimiter` ou Bucket4j)

### Produção
- [ ] **Mudar `REFRESH_MS` de 5 s → 30 s** — `clientfrontweb/app/conta/layout.tsx` e `adminfrontweb/app/dashboard/layout.tsx`
- [ ] **JWT_SECRET forte** — garantir que o segredo usado em produção não é o valor de dev; injetar via variável de ambiente segura (não hard-coded)
- [ ] **HTTPS** — configurar reverse proxy (Nginx ou Caddy) com certificado SSL antes de expor publicamente

---

## 🟡 Recomendado
_Melhora significativamente a experiência; implementar na próxima iteração._

### Storefront (cliente)
- [ ] **Rating médio nos cards de produto** — calcular média das reviews e mostrar estrelas no `ProductCard` (o backend já tem `GET /api/products/{id}/reviews`)
- [ ] **Ordenação da listagem de produtos** — dropdown com opções: mais recente, preço crescente/decrescente, nome A-Z
- [ ] **Filtro de preço** — slider ou inputs min/max na sidebar de `/produtos`
- [ ] **Histórico de estados da encomenda** — timeline visual no detalhe (`/conta/pedidos/[id]`) mostrando a progressão: Pendente → Confirmado → Enviado → Entregue
- [ ] **Aviso de expiração de sessão** — quando o token JWT expirar (24 h), redirecionar com mensagem em vez de erros silenciosos
- [ ] **Stock visível no produto** — indicar "Últimas X unidades" ou "Esgotado" na página de detalhe

### Admin
- [ ] **Filtrar encomendas por estado** — dropdown na listagem `/dashboard/pedidos` para filtrar por PENDING, CONFIRMED, etc.
- [ ] **Pesquisa de produtos no admin** — campo de pesquisa por nome na lista `/dashboard/produtos`
- [ ] **Paginação na lista de utilizadores** — `/dashboard/utilizadores` não tem paginação ainda
- [ ] **Confirmações com modal** — substituir `confirm()` nativo (bloqueante) por um modal React em `deleteProduct`, `deleteCategory`, `deleteAddress`

### Backend
- [ ] **Endpoint de reviews por utilizador** — `GET /api/users/{id}/reviews` para mostrar reviews do utilizador no perfil
- [ ] **Validar unicidade de review** — impedir que um utilizador submeta mais do que uma review por produto

---

## 🔵 Backlog
_Bom ter no futuro; implementar quando a base estiver estável._

### Funcionalidades de utilizador
- [ ] **Lista de desejos (wishlist)** — guardar produtos para comprar mais tarde
- [ ] **Comparação de produtos** — selecionar até 3 produtos e comparar side-by-side
- [ ] **Moderação de reviews** — admin pode aprovar/rejeitar reviews antes de serem públicas
- [ ] **Notificações por email** — confirmação de encomenda, mudança de estado (SHIPPED, DELIVERED)
- [ ] **Rastreamento de envio** — campo de tracking number na encomenda + link para transportadora
- [ ] **Fluxo de devoluções** — o utilizador pede devolução, admin aceita/rejeita, estado REFUNDED

### Funcionalidades de admin
- [ ] **Analytics com gráficos** — receita por período, encomendas por dia/semana, produtos mais vendidos (ex: Recharts ou Chart.js)
- [ ] **Operações em massa** — selecionar vários produtos e mudar estado/categoria de uma vez
- [ ] **Exportar encomendas** — download CSV/Excel da lista de encomendas
- [ ] **Gestão de banners/destaques** — definir quais produtos aparecem na homepage em destaque

### Produto
- [ ] **Variantes de produto** — tamanho, cor, etc. (requer alterações no schema da BD e na UI)
- [ ] **Códigos de desconto / cupões** — criar cupões com percentagem ou valor fixo
- [ ] **Integração de pagamento real** — Stripe, MB Way API ou Referência Multibanco
- [ ] **SEO** — meta tags dinâmicas por produto (`generateMetadata` no Next.js), Open Graph para partilha em redes sociais

### Plataforma
- [ ] **Modo escuro** — toggle dark/light usando variáveis CSS do Tailwind v4
- [ ] **Multi-idioma** — suporte pt/en com `next-intl` ou similar
- [ ] **API documentada** — Swagger/OpenAPI no backend (SpringDoc já é uma dependência Maven fácil de adicionar)
- [ ] **CI/CD** — GitHub Actions pipeline: build → testes → lint → deploy automático

---

## ✅ Concluído
_Itens finalizados e em produção._

- ✅ Autenticação JWT com Spring Security (login, registo, `/api/auth/me`)
- ✅ CRUD de produtos com upload de imagens (resize + WebP via Sharp)
- ✅ CRUD de categorias no admin
- ✅ Gestão de encomendas com atualização de estado no admin
- ✅ Checkout com seleção de morada e método de pagamento
- ✅ Sistema de reviews por produto
- ✅ Conta do cliente com sidebar: encomendas, moradas, perfil, alterar password
- ✅ Dashboard admin com KPIs, alertas de stock baixo e encomendas recentes
- ✅ Auto-refresh de dados a cada 5 s (configurável)
- ✅ Proteção de rotas com proxy (Next.js 16)
- ✅ Pesquisa de produtos por nome
- ✅ Filtragem por categoria com sidebar na listagem
- ✅ Paginação em produtos, encomendas e pesquisa
- ✅ Imagens de seed copiadas para o volume Docker no arranque
- ✅ Acesso LAN com IP dinâmico (`start.sh`)
- ✅ Segurança: removido cookie `user-info` httpOnly:false, substituído por `/api/auth/me`
