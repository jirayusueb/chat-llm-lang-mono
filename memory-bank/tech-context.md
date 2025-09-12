# Tech Context: chat-llm-lang-mono

## Technology Stack

### Runtime & Package Manager

- **Bun**: Fast JavaScript runtime and package manager
- **Version**: 1.2.12
- **Benefits**: Fast installs, built-in bundler, TypeScript support

### Frontend Technologies

- **Next.js**: 15.5.0 (App Router)
- **React**: 19.1.0
- **TypeScript**: 5.x
- **TailwindCSS**: 4.1.10
- **shadcn/ui**: Component library
- **Radix UI**: 1.4.2 (Accessible primitives)

### Backend Technologies

- **Elysia**: 1.3.21 (Type-safe web framework)
- **Better-Auth**: 1.3.9 (Authentication library)
- **Drizzle ORM**: 0.44.2 (Type-safe ORM)
- **SQLite**: File-based database
- **LibSQL**: 0.15.9 (SQLite client)

### Development Tools

- **Turborepo**: 2.5.4 (Monorepo build system)
- **Biome**: 2.2.2 (Linter and formatter)
- **Ultracite**: 5.3.3 (Code quality enforcement)
- **TypeScript**: 5.8.2 (Type checking)

## Development Setup

### Prerequisites

- Bun 1.2.12 or later
- Node.js 18+ (for compatibility)
- Git for version control

### Installation

```bash
# Install dependencies
bun install

# Start development servers
bun dev

# Start specific app
bun dev:web    # Frontend only
bun dev:server # Backend only
```

### Database Setup

```bash
# Start local SQLite database
cd apps/server && bun db:local

# Push schema changes
bun db:push

# Open database studio
bun db:studio
```

## Project Structure

### Monorepo Layout

```
chat-llm-lang-mono/
├── apps/
│   ├── web/          # Next.js frontend
│   └── server/       # Elysia backend
├── packages/         # Shared packages (future)
├── memory-bank/      # Project documentation
└── root config files
```

### Frontend Structure

```
apps/web/
├── src/
│   ├── app/          # Next.js App Router
│   ├── components/   # React components
│   └── lib/          # Utilities and configs
├── public/           # Static assets
└── config files
```

### Backend Structure

```
apps/server/
├── src/
│   ├── db/           # Database configuration
│   ├── lib/          # Core services
│   └── routers/      # API routes
├── local.db          # SQLite database file
└── config files
```

## Configuration Files

### Root Configuration

- `package.json`: Workspace configuration
- `turbo.json`: Build pipeline configuration
- `biome.json`: Linting and formatting rules
- `bts.jsonc`: Better-T-Stack configuration
- `bunfig.toml`: Bun configuration

### Frontend Configuration

- `next.config.ts`: Next.js configuration
- `tailwind.config.js`: TailwindCSS configuration
- `components.json`: shadcn/ui configuration
- `tsconfig.json`: TypeScript configuration

### Backend Configuration

- `drizzle.config.ts`: Database configuration
- `tsconfig.json`: TypeScript configuration

## Dependencies

### Frontend Dependencies

```json
{
  "next": "15.5.0",
  "react": "19.1.0",
  "tailwindcss": "4.1.10",
  "better-auth": "1.3.9",
  "@tanstack/react-query": "5.85.5",
  "radix-ui": "1.4.2",
  "lucide-react": "0.487.0"
}
```

### Backend Dependencies

```json
{
  "elysia": "1.3.21",
  "better-auth": "1.3.9",
  "drizzle-orm": "0.44.2",
  "@libsql/client": "0.15.9",
  "zod": "4.0.2"
}
```

## Environment Variables

### Frontend (.env.local)

```env
NEXT_PUBLIC_SERVER_URL=http://localhost:3000
```

### Backend (.env)

```env
DATABASE_URL=file:local.db
CORS_ORIGIN=http://localhost:3001
```

## Build & Deployment

### Development

- **Frontend**: http://localhost:3001
- **Backend**: http://localhost:3000
- **Database Studio**: Available via `bun db:studio`

### Production Build

```bash
# Build all apps
bun build

# Build specific app
bun build --filter=web
bun build --filter=server
```

### Database Operations

```bash
# Generate migrations
bun db:generate

# Run migrations
bun db:migrate

# Push schema changes
bun db:push
```

## Code Quality Standards

### Linting & Formatting

- **Biome**: Fast linter and formatter
- **Ultracite**: Code quality enforcement
- **TypeScript**: Strict type checking
- **ESLint**: Additional rules (if needed)

### Code Style

- Functional programming patterns
- TypeScript interfaces over types
- Result pattern for error handling
- Consistent naming conventions
- Comprehensive error handling

## Performance Considerations

### Frontend

- React Server Components for better performance
- Dynamic imports for code splitting
- Image optimization with Next.js
- TailwindCSS for optimized CSS

### Backend

- Elysia's high-performance routing
- Drizzle ORM for efficient queries
- SQLite for fast local development
- CORS optimization for production

### Build System

- Turborepo for parallel builds
- Bun for fast package management
- TypeScript compilation optimization
- Tree shaking for smaller bundles
