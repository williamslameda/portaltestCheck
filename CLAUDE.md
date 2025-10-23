# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `npm run dev` - Start development server on http://localhost:3000
- `npm run build` - Build the application for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint for code quality checks
- `npm test` - Open Cypress test runner for interactive testing
- `npm run unit-test:ci` - Run Cypress component tests in CI mode
- `npm run api:code-gen` - Generate API client code from OpenAPI schema

## Architecture Overview

This is a Next.js 15 application using the App Router with the following key architectural patterns:

### Technology Stack
- **Framework**: Next.js 15.2.5 with App Router
- **UI Library**: PrimeReact 10.9.7 with PrimeFlex and PrimeIcons
- **State Management**: Redux Toolkit with RTK Query for API calls
- **Authentication**: NextAuth.js with multi-provider support (Azure AD, AWS Cognito)
- **Testing**: Cypress for both component and E2E testing
- **Styling**: SCSS with custom theme and globals.css
- **TypeScript**: Full TypeScript support with strict configuration

### Project Structure
- `app/` - Main application directory using App Router
  - `api/` - API routes (NextAuth and health check)
  - `_components/` - Shared components (Footer, HeadMenu, Logo, Logout)
  - `_providers/` - Context providers (NextAuth, PrimeReact, Redux)
  - `redux/` - Redux store, slices, and RTK Query services
  - Feature modules organized by business domain:
    - `apps/` - Application menu and navigation
    - `desarrollo/` - Development module (pre-calculations)
    - `calidad/` - Quality control module
    - `produccion/` - Production module
    - `configuracion/` - Configuration modules

### Key Patterns

#### 1. Layered Provider Architecture
The app uses nested providers in `app/layout.tsx`:
```
PrimeProvider (UI localization)
  └─ NextAuthProvider (auth + token refresh)
      └─ ReduxProvider (state management)
          └─ Application content
```

#### 2. Authentication & Token Management
- **Strategy**: JWT-based sessions with NextAuth.js
- **Providers**: Azure AD (Microsoft) and AWS Cognito
- **Token Refresh**: Two-layer approach:
  - Proactive: Refresh tokens expiring within 15 minutes (in JWT callback)
  - Reactive: Middleware retries API calls with refreshed tokens on 401 errors
- **Session Structure**: Includes `accessToken`, `idToken`, `refreshToken`, user groups, and permissions
- **Forced Logout**: Automatic logout when token refresh fails

#### 3. Middleware-Based API Proxy
File: `middleware.ts`

The middleware intercepts all `/api/portalAlfa/**` requests and:
- Adds Authorization header with JWT token
- Rewrites URLs from `/api/portalAlfa/api/v1/**` to `{API_URL}/api/v1/**`
- Handles token expiration by refreshing and retrying failed requests
- Logs request/response details for debugging

This pattern keeps token management centralized and transparent to components.

#### 4. RTK Query with OpenAPI Code Generation
**Workflow**:
1. Backend provides OpenAPI schema in `api.json`
2. Run `npm run api:code-gen` to generate TypeScript hooks
3. Generated endpoints appear in `app/redux/services/endpointsApi.ts`
4. Use hooks directly in components: `useGetApiV1PrecalculosQuery()`, `usePostApiV1PrecalculosCreateMutation()`

**Configuration**: See `openapi-config.json`

**Base API**: `app/redux/services/portalalfa.ts` contains:
- Base query configuration with automatic retry on 401
- Tag types for cache invalidation
- Test environment detection (skips auth in tests)

#### 5. Feature-Based Module Organization
Each business domain has its own directory structure:
```
[module-name]/
├── page.tsx                    # Module landing page
├── [sub-module]/
│   └── page.tsx                # Sub-module page
└── _components/                # Module-specific components
    └── ComponentName.tsx
```

This pattern promotes:
- Modular, maintainable code
- Encapsulation of feature-specific logic
- Easy addition of new business modules

#### 6. Permission-Based UI Rendering
Components check user permissions before rendering:
```typescript
const { data: userPermissions } = useGetMyPermissionsQuery()

{userPermissions?.precalculos?.puedeCrear && (
  <Button label="Nuevo Precálculo" />
)}
```

Permissions are fetched from `/api/v1/MyPermissions` and cached via RTK Query.

### API Integration
- **Frontend Path**: `/api/portalAlfa/api/v1/**`
- **Backend URL**: Configured via `API_URL` environment variable
- **Authentication**: JWT tokens automatically added via middleware
- **Error Handling**: Automatic retry on 401 with token refresh
- **Type Safety**: All endpoints generated from OpenAPI schema

### Build & Deployment
- **Output**: `standalone` mode for optimized Docker containers
- **Containerization**: Multi-stage Dockerfile with non-root user
- **CI/CD**: GitLab CI/CD pipeline (see `.gitlab-ci.yml`)
- **Environments**: Development, QA, Production

### Testing Strategy
- Cypress for component testing (`.cy.tsx` files co-located with components)
- Component tests use Cypress with Next.js dev server
- CI mode for automated testing in pipeline

## Development Guidelines

### Adding New Features
1. Create feature directory: `app/[module-name]/`
2. Create `page.tsx` as module landing page
3. Add components in `_components/` subdirectory
4. Use generated RTK Query hooks for API calls
5. Implement permission checks for restricted features

### Working with APIs
1. Backend updates OpenAPI schema in `api.json`
2. Run `npm run api:code-gen` to regenerate client
3. New hooks appear in `app/redux/services/endpointsApi.ts`
4. Import and use hooks in components
5. RTK Query handles caching, deduplication, and loading states

### Code Organization Conventions
- **`_components/`**: Shared/local components (underscore = private)
- **`_providers/`**: React context providers
- **`_hooks/`**: Custom React hooks
- **`_utils/`**: Utility functions
- **Path aliases**: Use `@/*` for cleaner imports from root

### Responsive Design
Use PrimeFlex utility classes for responsive layouts:
```typescript
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
  {/* Mobile: 1 col, Tablet: 2 cols, Desktop: 4 cols */}
</div>
```

### TypeScript Best Practices
- Strict mode enabled - all type checks enforced
- Use typed Redux hooks: `useAppDispatch()`, `useAppSelector()`
- Leverage generated types from OpenAPI schema
- No implicit any, undefined, or null

## Important Notes

### Security Considerations
- **Environment Variables**: `.env` file contains secrets (should be `.env.local`)
- **TLS Verification**: Currently disabled globally via `NODE_TLS_REJECT_UNAUTHORIZED = '0'` - should only be in development
- **Token Storage**: JWT tokens stored in NextAuth session, not localStorage

### Current Development Branch
- Main branch: `master`
- Current branch: `10-front-listar-precalculos` (active development)
- Recent work: Lista de Precálculos (Pre-calculations list screen)

### Common Pitfalls
- Always regenerate API client after backend changes: `npm run api:code-gen`
- Use generated RTK Query hooks instead of manual `fetch()` calls
- Check permissions before rendering sensitive UI elements
- Components must be client components (`"use client"`) when using hooks or browser APIs
- Middleware only intercepts `/api/portalAlfa/**` paths - use this prefix for all backend calls
