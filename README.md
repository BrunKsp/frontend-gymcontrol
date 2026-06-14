# GymControl — Sistema de Gerenciamento de Academia

Monorepo com frontend React e backend NestJS para gerenciamento de alunos, planos, mensalidades e frequência de academia.

---

## Estrutura do Projeto

```
gymcontrol/
├── frontend/          # React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── pages/     # Login, Dashboard, Alunos, Planos, Mensalidades, Frequência
│   │   ├── components/
│   │   ├── context/   # AppContext (estado global)
│   │   └── types/
│   └── package.json
├── backend/           # NestJS + TypeORM + PostgreSQL
│   ├── src/
│   │   ├── auth/           # Autenticação JWT
│   │   ├── students/       # CRUD de alunos
│   │   ├── plans/          # CRUD de planos
│   │   ├── monthlies/      # CRUD de mensalidades
│   │   ├── attendances/    # CRUD de frequência
│   │   └── dashboard/      # Estatísticas agregadas
│   └── package.json
├── package.json       # Workspace root (scripts unificados)
└── .gitignore
```

---

## 3. Arquitetura — MVC em Camadas (NestJS)

### Justificativa
O padrão **MVC com Arquitetura em Camadas** foi escolhido por:
- **Separação clara de responsabilidades**: Controller (recebe requests), Service (lógica de negócio), Repository (persistência)
- **Testabilidade**: cada camada pode ser testada isoladamente com mocks
- **Escalabilidade**: novos módulos seguem o mesmo padrão sem afetar os existentes
- **NestJS impõe naturalmente** este padrão via módulos, injeção de dependência e decorators

### Camadas

| Camada | Responsabilidade | Exemplo |
|--------|-----------------|---------|
| **Controller** | Recebe HTTP requests, valida DTOs, retorna responses | `StudentsController` |
| **Service** | Lógica de negócio, orquestração | `StudentsService` |
| **Repository** | Acesso ao banco de dados via TypeORM | `StudentsRepository` |
| **Entity** | Mapeamento objeto-relacional | `Student` |
| **DTO** | Validação de entrada com class-validator | `CreateStudentDto` |

---

## 4. Design Patterns

### Padrão 1 — Repository Pattern

**Problema que resolve:** Evita acoplamento direto entre a lógica de negócio e o banco de dados. Sem este padrão, os Services chamam diretamente o TypeORM, dificultando testes e troca de banco.

**Onde foi aplicado:** Em todos os módulos:
- `StudentsRepository` — [backend/src/students/repositories/](backend/src/students/repositories/)
- `PlansRepository` — [backend/src/plans/repositories/](backend/src/plans/repositories/)
- `MonthliesRepository` — [backend/src/monthlies/repositories/](backend/src/monthlies/repositories/)
- `AttendancesRepository` — [backend/src/attendances/repositories/](backend/src/attendances/repositories/)

**Por que foi escolhido:** Isola o acesso a dados, permitindo mockar o repositório nos testes unitários e trocar o ORM sem alterar a lógica de negócio.

---

### Padrão 2 — Facade Pattern

**Problema que resolve:** O Dashboard precisa de dados de 3 tabelas diferentes (Students, Monthlies, Attendances). Sem o Facade, o frontend precisaria fazer 3 chamadas separadas e agregar os dados no client-side.

**Onde foi aplicado:** `DashboardService` — [backend/src/dashboard/dashboard.service.ts](backend/src/dashboard/dashboard.service.ts)

**Por que foi escolhido:** Expõe uma interface simples (`GET /api/dashboard/stats`) que oculta a complexidade de múltiplas queries e cálculos agregados, reduzindo o acoplamento entre frontend e a estrutura interna do banco.

---

## Como Executar

### Pré-requisitos
- Node.js 18+
- PostgreSQL rodando

### 1. Configurar o banco
```bash
# Copie o arquivo de exemplo e preencha suas credenciais
cp backend/.env.example backend/.env
```

Edite `backend/.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=sua_senha
DB_DATABASE=gymcontrol
JWT_SECRET=sua_chave_secreta
JWT_EXPIRES_IN=7d
PORT=3001
```

### 2. Instalar dependências
```bash
# Na raiz do projeto
npm install --workspace=frontend
npm install --workspace=backend
```

### 3. Popular o banco (seed)
```bash
npm run seed
# Cria: admin@gymcontrol.com / admin123 + planos e alunos de exemplo
```

### 4. Rodar em desenvolvimento
```bash
# Frontend e backend juntos (na raiz)
npm run dev

# Ou separadamente:
npm run dev:frontend   # http://localhost:5173
npm run dev:backend    # http://localhost:3001/api
```

---

## Rotas da API

### Auth
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/auth/register` | Cadastrar usuário |
| POST | `/api/auth/login` | Login (retorna JWT) |
| GET | `/api/auth/profile` | Perfil do usuário logado |

### Students
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/students` | Listar todos |
| GET | `/api/students/:id` | Buscar por ID |
| POST | `/api/students` | Criar aluno |
| PATCH | `/api/students/:id` | Atualizar aluno |
| DELETE | `/api/students/:id` | Remover aluno |

### Plans
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/plans` | Listar todos |
| GET | `/api/plans/active` | Listar planos ativos |
| GET | `/api/plans/:id` | Buscar por ID |
| POST | `/api/plans` | Criar plano |
| PATCH | `/api/plans/:id` | Atualizar plano |
| DELETE | `/api/plans/:id` | Remover plano |

### Monthlies (Mensalidades)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/monthlies` | Listar todas |
| GET | `/api/monthlies/student/:studentId` | Por aluno |
| GET | `/api/monthlies/:id` | Buscar por ID |
| POST | `/api/monthlies` | Criar mensalidade |
| PATCH | `/api/monthlies/:id/pay` | Marcar como pago |
| PATCH | `/api/monthlies/:id` | Atualizar |
| DELETE | `/api/monthlies/:id` | Remover |

### Attendances (Frequência)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/attendances` | Listar todas (ou `?date=YYYY-MM-DD`) |
| GET | `/api/attendances/student/:studentId` | Por aluno |
| GET | `/api/attendances/:id` | Buscar por ID |
| POST | `/api/attendances` | Registrar entrada |
| PATCH | `/api/attendances/:id/checkout` | Registrar saída |
| PATCH | `/api/attendances/:id` | Atualizar |
| DELETE | `/api/attendances/:id` | Remover |

### Dashboard
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/dashboard/stats` | Estatísticas gerais |

---

> Todas as rotas (exceto `/api/auth/login` e `/api/auth/register`) requerem o header:  
> `Authorization: Bearer <token>`
