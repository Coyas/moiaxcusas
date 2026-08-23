# MoiaxCusas — Plataforma de E-commerce

> Documento de apresentação para cliente: descreve o que a plataforma é hoje, a arquitetura técnica, o plano de implementação em produção (Vercel + AWS) e o que falta para a tornar pronta para vender produtos reais (eletrónicos e outras categorias).

---

## 1. Visão geral

**MoiaxCusas** é uma plataforma de e-commerce full-stack, já funcional em ambiente de desenvolvimento, composta por três aplicações independentes que comunicam através de uma API REST:

| Aplicação | Função | Tecnologia |
|---|---|---|
| **Loja online (storefront)** | Site público onde os clientes navegam, pesquisam e compram produtos | Next.js 16 / React 19 |
| **Painel de administração** | Backoffice para gerir produtos, categorias, encomendas, utilizadores e stock | Next.js 16 / React 19 |
| **API / Backend** | Regras de negócio, autenticação, base de dados, upload de imagens | Spring Boot 4 / Java 21 |
| **Base de dados** | Armazenamento persistente de todas as entidades | PostgreSQL 16 |

A separação em três serviços independentes (em vez de um monólito) é uma decisão deliberada: permite escalar, atualizar e implantar cada parte de forma independente, e permite usar a infraestrutura mais adequada a cada uma — os frontends em Vercel (otimizado para Next.js) e o backend numa infraestrutura própria na AWS.

---

## 2. O que já existe e funciona hoje

### 2.1 Loja do cliente (`clientfrontweb`)
- Catálogo de produtos com paginação, pesquisa por nome e filtragem por categoria
- Página de detalhe do produto com imagens, descrição, stock e avaliações (reviews)
- Registo e login de utilizadores (JWT)
- Carrinho e checkout com seleção de morada de entrega e método de pagamento
- Área de conta do cliente (`/conta`): histórico de encomendas com detalhe, gestão de moradas, edição de perfil e password
- Sistema de avaliações (reviews) por produto
- Interface responsiva construída com Tailwind CSS v4

### 2.2 Painel de administração (`adminfrontweb`)
- Dashboard com KPIs, alertas de stock baixo e encomendas recentes
- CRUD completo de produtos, com upload de imagens (redimensionamento automático e conversão para WebP via Sharp, para otimizar peso e velocidade de carregamento)
- CRUD de categorias
- Gestão de encomendas com atualização de estado (pendente, confirmado, enviado, entregue)
- Gestão de utilizadores
- Acesso protegido por autenticação e verificação de papel (role) de administrador

### 2.3 Backend / API (`back-moiaxcusas`)
- API REST em Spring Boot 4 com autenticação JWT (Spring Security)
- Modelo de dados relacional maduro: utilizadores, moradas, categorias, produtos, imagens de produto, encomendas, itens de encomenda, pagamentos e avaliações
- Gestão de esquema de base de dados via Flyway (migrações versionadas)
- Upload e servimento de imagens de produto
- Endpoint `/api/auth/me` para leitura segura do utilizador autenticado (token JWT em cookie `httpOnly`, protegido contra XSS)

### 2.4 Infraestrutura de desenvolvimento
- Ambiente local totalmente orquestrado com **Docker Compose** (4 serviços: base de dados, backend, loja, admin)
- Scripts de arranque automatizados (`start.sh`) com deteção de IP local para testes em rede local (LAN)
- Documentação técnica (`README.md`, `dev-notes.md`) com histórico de decisões de arquitetura e resolução de problemas

**Resumo:** o produto já cobre o ciclo essencial de um e-commerce — catálogo, carrinho, checkout, conta de cliente e backoffice de gestão — e está pronto para ser demonstrado e testado. O que falta (secção 5) é sobretudo robustez operacional, meios de pagamento reais e funcionalidades que aumentam conversão e confiança do cliente final.

---

## 3. Arquitetura técnica

```
                         ┌─────────────────────────┐
                         │        Utilizador        │
                         └────────────┬─────────────┘
                                      │ HTTPS
                 ┌────────────────────┼────────────────────┐
                 ▼                                          ▼
     ┌───────────────────────┐                 ┌───────────────────────┐
     │   Loja (storefront)    │                 │  Painel admin          │
     │   Next.js 16 — Vercel  │                 │  Next.js 16 — Vercel   │
     │   moiaxcusas.com       │                 │  admin.moiaxcusas.com │
     └────────────┬───────────┘                 └────────────┬───────────┘
                  │  Server Actions / fetch (HTTPS)          │
                  └───────────────────┬───────────────────────┘
                                       ▼
                        ┌───────────────────────────┐
                        │   API REST — Spring Boot    │
                        │   AWS Lightsail (container) │
                        │   api.moiaxcusas.com        │
                        └──────────────┬───────────────┘
                                       │ JDBC (rede privada)
                                       ▼
                        ┌───────────────────────────┐
                        │   PostgreSQL                │
                        │   AWS Lightsail Managed DB  │
                        └───────────────────────────┘
                                       │
                                       ▼
                        ┌───────────────────────────┐
                        │  Armazenamento de imagens   │
                        │  AWS S3 (+ CloudFront CDN)  │
                        └───────────────────────────┘
```

### Porque esta separação
- **Frontends no Vercel**: a Vercel é a plataforma da própria equipa que criou o Next.js — deploys automáticos a cada `git push`, CDN global, HTTPS automático, preview de cada branch/PR antes de ir para produção, e otimização automática de imagens e Server Components. Ideal para o storefront (velocidade = conversão) e para o admin (deploys frequentes e seguros).
- **Backend na AWS**: a API precisa de correr continuamente, gerir ligações de longa duração à base de dados e ter controlo total sobre recursos (CPU, memória, disco para uploads). A AWS Lightsail dá isso com um modelo de preço fixo e previsível, sem a complexidade operacional de um cluster Kubernetes.
- **Base de dados gerida**: evita que a equipa tenha de gerir backups, patches de segurança e alta disponibilidade manualmente.

---

## 4. Plano de implementação em produção

### 4.1 Frontends → Vercel

| Passo | Detalhe |
|---|---|
| 1 | Criar dois projetos Vercel, ligados aos diretórios `clientfrontweb/` e `adminfrontweb/` do repositório Git |
| 2 | Configurar variáveis de ambiente (`NEXT_PUBLIC_API_URL`, `API_URL`) a apontar para o domínio do backend em produção (`https://api.moiaxcusas.com`) |
| 3 | Associar domínios próprios (ex. `moiaxcusas.com` para a loja, `admin.moiaxcusas.com` para o backoffice) com SSL automático da Vercel |
| 4 | Ativar deploys automáticos: cada push a `main` implanta em produção; cada PR gera uma preview URL para validação antes do merge |
| 5 | Restringir o acesso ao projeto admin (proteção por password da Vercel ou IP allowlist) como camada extra de segurança, já que expõe o backoffice |

Custo estimado: o plano gratuito da Vercel cobre bem a fase inicial; um plano Pro (~20 USD/mês por membro) traz mais largura de banda, analytics e proteção de preview — recomendado assim que houver tráfego real.

### 4.2 Backend → AWS Lightsail (opção recomendada para arrancar)

O Lightsail é a opção certa para o momento atual do projeto: preço fixo, setup simples, sem a curva de aprendizagem e overhead de gestão de um cluster Kubernetes.

| Passo | Detalhe |
|---|---|
| 1 | Criar uma instância **Lightsail Container Service** (ou uma instância de VM com Docker) para correr a imagem do `back-moiaxcusas` |
| 2 | Criar uma **Lightsail Managed Database (PostgreSQL)** — backups automáticos diários, patching automático |
| 3 | Configurar variáveis de ambiente de produção (URL da BD, `JWT_SECRET` forte, origens CORS dos domínios Vercel) |
| 4 | Emitir certificado SSL (Lightsail fornece certificado gerido) e associar o domínio `api.moiaxcusas.com` |
| 5 | Mover o armazenamento de imagens de produto do volume Docker local para **Amazon S3**, com **CloudFront** como CDN — mais durável, escalável e rápido do que um volume de disco anexado a um único container |
| 6 | Configurar alarmes básicos (CPU, memória, espaço em disco) via CloudWatch |

Custo estimado: um plano Lightsail de 1–2 GB RAM (~10–20 USD/mês) + base de dados gerida (~15 USD/mês) cobre confortavelmente a fase inicial de uma loja pequena/média.

### 4.3 Alternativa: AWS EKS (Kubernetes) — para quando houver escala

Faz sentido migrar para Kubernetes (Amazon EKS) quando a loja atingir um dos seguintes pontos:
- Necessidade de **escalar automaticamente** o backend em picos de tráfego (campanhas, Black Friday)
- Múltiplos serviços de backend (ex. separar pagamentos, notificações, catálogo em microserviços)
- Requisitos de **alta disponibilidade** com múltiplas réplicas e zero-downtime deployments
- Equipa técnica dedicada capaz de gerir a complexidade operacional adicional

| Vantagens do EKS | Trade-offs |
|---|---|
| Auto-scaling horizontal do backend conforme a carga | Custo base mais elevado (cluster EKS tem uma taxa fixa mensal + nós EC2) |
| Rolling deployments sem downtime, rollback automático | Requer conhecimento de Kubernetes (manifests, Helm, ingress controllers) |
| Integração nativa com balanceadores de carga AWS, auto-scaling groups | Mais peças móveis para monitorizar e manter seguras |
| Mesmo cluster pode alojar múltiplos serviços/microserviços no futuro | Overkill para o volume de tráfego atual do projeto |

**Recomendação:** arrancar com Lightsail (secção 4.2) e só migrar para EKS quando houver métricas reais de tráfego que justifiquem a complexidade adicional. A imagem Docker do backend já está pronta (`back-moiaxcusas/Dockerfile`) e funciona sem alterações em qualquer um dos dois ambientes — a migração é uma mudança de infraestrutura, não de código.

### 4.4 CI/CD
Recomenda-se um pipeline de GitHub Actions que, a cada push a `main`:
1. Corre testes automáticos do backend e frontends
2. Constrói a imagem Docker do backend e publica no Amazon ECR (registo de imagens da AWS)
3. Atualiza o Lightsail Container Service com a nova imagem
4. Os frontends são implantados automaticamente pela própria Vercel (não precisa de passo manual no pipeline)

---

## 5. O que falta para ficar pronto para vender a clientes reais

Com base no estado atual do código, esta é a lista priorizada do que falta antes de expor a loja publicamente para vendas de eletrónicos e outros produtos.

### 5.1 Crítico — antes de aceitar a primeira venda real
- **Pagamento real** — atualmente o checkout regista o método de pagamento mas não integra nenhum processador real. É necessário integrar um gateway (Stripe é o mais direto para cartão; para o mercado português/PT, considerar também Multibanco/MB Way via SIBS ou Stripe's Multibanco support)
- **Validação de stock no checkout** — garantir que não se vende um produto sem stock disponível no momento da confirmação da encomenda
- **HTTPS de ponta a ponta** — já coberto automaticamente pela Vercel e pelo certificado gerido do Lightsail, mas confirmar que todas as chamadas entre loja/admin e API usam sempre `https://`
- **`JWT_SECRET` forte e gerido em produção** — nunca reutilizar o valor de desenvolvimento; guardar em secret manager (AWS Secrets Manager ou variável de ambiente segura no Lightsail)
- **Páginas de erro (404 / 500)** — para não expor erros técnicos ao cliente final
- **Rate limiting no login** — proteção contra ataques de força bruta

### 5.2 Importante — melhora significativamente a confiança e conversão
- **Notificações por email** — confirmação de encomenda e atualizações de estado (envio, entrega); essencial para a experiência de compra esperada por qualquer cliente
- **Faturação** — emissão de fatura/recibo (particularmente relevante em Portugal, onde há requisitos legais de faturação — a considerar integração com um sistema de faturação certificado, ex. InvoiceXpress, Moloni, ou faturação eletrónica AT)
- **SEO** — meta tags dinâmicas por produto, Open Graph para partilha em redes sociais; crítico para um e-commerce de eletrónicos ser encontrado no Google
- **Filtro de preço e ordenação de produtos** — comportamento standard que os clientes esperam ao pesquisar eletrónicos (por preço, mais recente, etc.)
- **Rastreamento de envio** — número de tracking associado à encomenda
- **Rating médio visível nos cards de produto** — aumenta confiança na decisão de compra
- **Testes automatizados do backend** — atualmente inexistentes; necessários para evoluir a plataforma com segurança

### 5.3 Recomendado a médio prazo
- **Variantes de produto** — relevante para eletrónicos (cor, capacidade de armazenamento, versão) — requer alteração ao esquema da base de dados
- **Cupões / códigos de desconto** — ferramenta de marketing standard
- **Lista de desejos (wishlist)**
- **Fluxo de devoluções** — importante em eletrónicos, onde a taxa de devolução é tipicamente mais alta
- **Analytics de vendas no admin** — receita por período, produtos mais vendidos (gráficos)
- **Documentação de API (Swagger/OpenAPI)** — facilita integrações futuras (ex. app móvel, ERP)
- **Multi-idioma** — relevante se o cliente vender fora de Portugal

### 5.4 Já resolvido / não é motivo de preocupação
A base técnica é sólida: autenticação segura (JWT + cookies `httpOnly`), proteção contra XSS, gestão de imagens otimizada (resize + WebP automático), gestão de esquema de base de dados versionada (Flyway), e arquitetura testada em ambiente containerizado que replica fielmente o que corre em produção.

---

## 6. Resumo executivo para o cliente

A plataforma **já tem o essencial de um e-commerce funcional**: catálogo, carrinho, checkout, conta de cliente e um backoffice de gestão completo. A arquitetura escolhida (Next.js na Vercel + Spring Boot na AWS) é a mesma usada por produtos de e-commerce de referência no mercado — rápida para o cliente final, barata para arrancar, e com um caminho claro de evolução (Lightsail → Kubernetes) à medida que o negócio cresce.

Os itens em falta mais urgentes — **pagamento real, faturação e validação de stock** — são o foco recomendado antes do lançamento público. O restante (SEO, cupões, wishlist, analytics) pode ser adicionado de forma incremental depois do lançamento, sem necessidade de reescrever nada da base atual.
