# Folder Structure: chat-llm-lang-mono

## Root Directory

```
chat-llm-lang-mono/
├── apps/                    # Application workspaces
├── packages/                # Shared packages (future)
├── memory-bank/             # Project documentation
├── node_modules/            # Dependencies
├── package.json             # Root workspace configuration
├── turbo.json              # Turborepo configuration
├── biome.json              # Biome linting/formatting config
├── bts.jsonc               # Better-T-Stack configuration
├── bunfig.toml             # Bun configuration
├── tsconfig.json           # Root TypeScript config
├── bun.lock                # Bun lockfile
└── README.md               # Project documentation
```

## Apps Directory

```
apps/
├── web/                    # Next.js frontend application
└── server/                 # Elysia backend application
```

## Frontend (apps/web/)

```
apps/web/
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── dashboard/      # Protected dashboard page
│   │   ├── login/          # Authentication pages
│   │   ├── layout.tsx      # Root layout component
│   │   ├── page.tsx        # Home page
│   │   └── favicon.ico     # Site favicon
│   ├── components/         # React components
│   │   ├── ai-elements/    # AI chat components (20+ components)
│   │   ├── ui/             # shadcn/ui components
│   │   ├── header.tsx      # Navigation header
│   │   ├── loader.tsx      # Loading component
│   │   ├── mode-toggle.tsx # Theme toggle
│   │   ├── providers.tsx   # Context providers
│   │   ├── sign-in-form.tsx # Sign-in form
│   │   ├── sign-up-form.tsx # Sign-up form
│   │   ├── theme-provider.tsx # Theme context
│   │   └── user-menu.tsx   # User dropdown menu
│   ├── features/           # Feature-based modules
│   │   ├── auth/           # Authentication feature
│   │   ├── chat/           # Chat feature with AI integration
│   │   └── common/         # Shared components and utilities
│   ├── lib/                # Utilities and configurations
│   │   ├── auth-client.ts  # Better-Auth client
│   │   └── utils.ts        # Utility functions
│   └── index.css           # Global styles
├── components.json         # shadcn/ui configuration
├── next.config.ts          # Next.js configuration
├── next-env.d.ts           # Next.js type definitions
├── package.json            # Frontend dependencies
├── postcss.config.mjs      # PostCSS configuration
└── tsconfig.json           # Frontend TypeScript config
```

## Backend (apps/server/)

```
apps/server/
├── src/
│   ├── db/                 # Database configuration
│   │   ├── index.ts        # Database connection
│   │   └── schema/         # Database schemas
│   │       └── auth.ts     # Authentication schema
│   ├── lib/                # Core services
│   │   └── auth.ts         # Better-Auth configuration
│   ├── plugins/            # Custom middleware
│   │   ├── cors.plugin.ts  # CORS configuration
│   │   └── logger.plugin.ts # Logging middleware
│   ├── routers/            # API route handlers
│   │   ├── chat.ts         # Chat API routes
│   │   ├── health.ts       # Health check routes
│   │   └── index.ts        # Route definitions
│   └── index.ts            # Main server entry point
├── local.db                # SQLite database file
├── drizzle.config.ts       # Drizzle ORM configuration
├── package.json            # Backend dependencies
└── tsconfig.json           # Backend TypeScript config
```

## Memory Bank (memory-bank/)

```
memory-bank/
├── projectbrief.md         # Project overview and requirements
├── product-context.md      # Product goals and user experience
├── system-patterns.md      # Architecture and design patterns
├── tech-context.md         # Technology stack and setup
├── active-context.md       # Current work and decisions
├── progress.md             # What works and what's left
├── folder-structure.md     # This file - directory structure
└── design-system/          # Design system documentation (future)
```

## Key Files Explained

### Root Configuration

- **package.json**: Defines workspaces and shared scripts
- **turbo.json**: Configures build pipeline and caching
- **biome.json**: Linting and formatting rules
- **bts.jsonc**: Better-T-Stack project configuration
- **bunfig.toml**: Bun runtime configuration

### Frontend Structure

- **app/**: Next.js App Router directory with pages and layouts
- **components/**: Reusable React components
- **lib/**: Utility functions and configurations
- **ui/**: shadcn/ui component library

### Backend Structure

- **db/**: Database connection and schema definitions
- **lib/**: Core services and configurations
- **routers/**: API route handlers
- **index.ts**: Main server entry point

### Database Schema

- **auth.ts**: User, session, account, and verification tables
- **index.ts**: Database connection configuration
- **local.db**: SQLite database file

## File Naming Conventions

### Components

- **PascalCase**: React components (e.g., `UserMenu.tsx`)
- **kebab-case**: Utility files (e.g., `auth-client.ts`)
- **camelCase**: Function names and variables

### Pages

- **page.tsx**: Next.js page components
- **layout.tsx**: Layout components
- **loading.tsx**: Loading UI components
- **error.tsx**: Error boundary components

### Database

- **schema/**: Database schema files
- **migrations/**: Database migration files (future)
- **queries/**: Database query files (future)

### Configuration

- **kebab-case**: Config files (e.g., `next.config.ts`)
- **camelCase**: JavaScript/TypeScript configs
- **dotfiles**: Environment files (e.g., `.env`)

## Directory Purposes

### Frontend Directories

- **app/**: Next.js App Router pages and layouts
- **components/**: Reusable UI components
- **lib/**: Shared utilities and configurations
- **public/**: Static assets (images, icons, etc.)

### Backend Directories

- **db/**: Database-related code and schemas
- **lib/**: Core services and business logic
- **routers/**: API route definitions
- **middleware/**: Custom middleware (future)

### Shared Directories

- **types/**: Shared TypeScript types (future)
- **utils/**: Shared utility functions (future)
- **constants/**: Application constants (future)

## Future Additions

### Planned Directories

```
packages/
├── shared/                 # Shared utilities and types
├── ui/                     # Shared UI components
└── config/                 # Shared configurations

apps/web/src/
├── hooks/                  # Custom React hooks
├── stores/                 # State management
├── services/               # API services
└── types/                  # TypeScript type definitions

apps/server/src/
├── middleware/             # Custom middleware
├── services/               # Business logic services
├── types/                  # TypeScript type definitions
└── utils/                  # Utility functions
```

### Memory Bank Extensions

```
memory-bank/
├── design-system/          # Design system documentation
├── api/                    # API documentation
├── deployment/             # Deployment guides
└── testing/                # Testing strategies
```
