# System Patterns: chat-llm-lang-mono

## Architecture Overview

The project follows a clean monorepo architecture with clear separation of concerns between frontend and backend applications.

```mermaid
graph TB
    subgraph "Frontend (Next.js)"
        UI[UI Components]
        Pages[Pages & Routes]
        Features[Feature Modules]
        Chat[Chat Feature]
        Auth[Auth Client]
        State[State Management]
    end

    subgraph "Backend (Elysia)"
        API[API Routes]
        ChatAPI[Chat API]
        AuthServer[Auth Server]
        DB[Database Layer]
    end

    subgraph "Database"
        SQLite[(SQLite)]
        Schema[Auth Schema]
    end

    subgraph "AI Integration"
        Ollama[Ollama Provider]
        AI[AI SDK v5]
    end

    UI --> Pages
    Pages --> Features
    Features --> Chat
    Chat --> Auth
    Auth --> API
    API --> ChatAPI
    ChatAPI --> AI
    AI --> Ollama
    API --> AuthServer
    AuthServer --> DB
    DB --> SQLite
    SQLite --> Schema
```

## Key Technical Decisions

### 1. Monorepo Structure

- **Turborepo**: Manages build caching and parallel execution
- **Bun Workspaces**: Handles dependency management
- **Shared Types**: Common TypeScript types across apps

### 2. Authentication System

- **Better-Auth**: Modern authentication library
- **Drizzle Adapter**: Type-safe database integration
- **Session Management**: Secure cookie-based sessions
- **CORS Configuration**: Proper cross-origin setup

### 3. Database Design

- **SQLite**: Lightweight, file-based database
- **Drizzle ORM**: Type-safe database operations
- **Schema-First**: Database schema drives TypeScript types
- **Migrations**: Version-controlled schema changes
- **Chat Schema**: Conversations and messages tables with proper relationships
- **User Relationships**: Foreign key constraints for data integrity

### 4. Frontend Architecture

- **Next.js 15**: App Router with React Server Components
- **shadcn/ui**: Consistent UI component library
- **TailwindCSS**: Utility-first styling
- **TypeScript**: Strict type checking
- **Feature Modules**: Organized by feature rather than file type
- **IBM Plex Fonts**: Modern typography with Thai support

### 5. Chat Implementation

- **AI SDK v5**: Modern AI integration with streaming support
- **Eden Treaty Client**: Type-safe API communication
- **Ollama Provider**: Local AI model integration
- **Zod Validation**: Runtime request validation
- **Feature Architecture**: Modular chat feature organization
- **Auto-scrolling**: Smooth conversation experience
- **AI Elements Library**: 20+ comprehensive chat components
- **File Upload**: Multi-file support with validation and error handling
- **User Experience**: Toast notifications, typing indicators, loading states
- **Error Handling**: Result pattern with comprehensive error management

## Design Patterns

### 1. Error Handling Pattern

```typescript
// Result pattern instead of try-catch
type Result<T, E = Error> =
  | { success: true; data: T }
  | { success: false; error: E };

// Usage example
function fetchUser(id: string): Result<User> {
  // Implementation with Result pattern
}
```

### 2. Component Structure

```typescript
// Functional components with TypeScript interfaces
interface ComponentProps {
  // Props definition
}

export function Component({ prop1, prop2 }: ComponentProps) {
  // Component implementation
}
```

### 3. API Route Pattern

```typescript
// Elysia route handlers
app.get("/api/endpoint", async (context) => {
  // Handler implementation
  return { data: result };
});
```

### 4. Database Query Pattern

```typescript
// Drizzle ORM queries
const users = await db.select().from(user).where(eq(user.email, email));
```

### 5. Selection Pattern

```typescript
// Select utility for conditional value selection
import { select, selectResult, selectMany } from "@/utils/select";

// Value-based selection
const result = select(5, 5, "default"); // "default"

// Function-based selection
const result = select(10, (v) => v > 5, "small"); // "small"

// Result-based selection
const result = select(ok("success"), (r) => r.isOk(), "error"); // "success"

// Multiple conditions
const result = selectMany(
  5,
  [(v) => v > 10, (v) => v === 5, (v) => v < 0],
  "default"
); // 5 (second condition matches)
```

## Component Relationships

### Frontend Components

- **Layout**: Root layout with providers and header
- **Auth Forms**: Sign-in and sign-up forms
- **UI Components**: Reusable shadcn/ui components
- **AI Elements**: 20+ comprehensive chat components
- **Chat Interface**: Full-featured chat with streaming and file upload
- **Providers**: Context providers for state management

### Backend Services

- **Auth Service**: Better-Auth configuration and handlers
- **Database Service**: Drizzle ORM setup and queries
- **API Routes**: Elysia route handlers
- **CORS Middleware**: Cross-origin request handling

## Data Flow

### 1. Authentication Flow

1. User submits auth form
2. Frontend sends request to auth API
3. Better-Auth processes authentication
4. Session created and stored in database
5. Cookie set for subsequent requests

### 2. API Request Flow

1. Frontend makes API request
2. CORS middleware validates origin
3. Route handler processes request
4. Database query executed
5. Response returned to frontend

### 3. Database Operations

1. Schema defines table structure
2. Drizzle generates TypeScript types
3. Queries use type-safe operations
4. Results mapped to application types

## Security Patterns

### 1. Authentication Security

- Secure cookie attributes
- CSRF protection
- Session validation
- Password hashing

### 2. API Security

- CORS configuration
- Request validation
- Error handling
- Rate limiting (planned)

### 3. Database Security

- Parameterized queries
- Type-safe operations
- Connection security
- Data validation

## Performance Patterns

### 1. Frontend Optimization

- React Server Components
- Dynamic imports
- Image optimization
- Bundle splitting

### 2. Backend Optimization

- Elysia's high performance
- Database query optimization
- Caching strategies (planned)
- Response compression

### 3. Build Optimization

- Turborepo caching
- Parallel builds
- Tree shaking
- Code splitting
