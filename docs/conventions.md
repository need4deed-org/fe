# Conventions

## Documentation

- All documentation belongs in the [/docs](./) directory
- Documentation file names should use kebab case

> The CLAUDE.md file includes instructions to read and follow everything in the /docs directory

## Constants

- Global constants belong in the [/constants](../src/constants/) directory
- Modules should be domain-specific
- File names should use kebab case
- Constant object variable name should use Screaming Snake Case
- Constant objects should be declared "as const" so types can be read using typeof

## Types

- Global types belong in the [/types](../src/types/) directory
- Modules should be named after the type in them. Example: Link.ts

## Routing

All routing must use constructor methods in [/constants/routes.ts](../src/constants/routes.ts)

## Component File Structure

- Components should be exported as non default
- Modules should be names after the component in them: `Sidebar.tsx`
- Complex modules should be nested into directories: `/components/Layout/DashboardLayout/DashboardLayout.tsx`
  - Add an index.ts file to export root component: `/components/Layout/DashboardLayout/index.ts`
    - Export root component: `export * from "./DashboardLayout"`
  - Supporting components get placed at the level they are consumed. Example: `/components/Layout/DashboardLayout/NotificationBadge.tsx`
- Components should be placed higher than all of the modules they are consumed in
- Place Styled Components in the folder's existing styles file (or a new sibling `styles.ts`, e.g. `/components/Layout/DashboardLayout/styles.ts`), not inside `Component.tsx`, for readability
- Reuse existing UI primitives from `src/components/core/` and the folder's shared styles instead of introducing new visual styles

## React

- Do not wrap small functions, trivial event handlers, or cheap derived values in `useMemo` or `useCallback`; use them only for genuinely expensive computations (e.g. filtering or sorting large lists) or when referential stability is required by a `memo()` child, a `useEffect` dependency, or a context value
- Compute derived values during render instead of storing them in `useState` and syncing via `useEffect`, and run user-triggered side effects directly in event handlers
- Never define components inside another component; declare them at module scope and pass props
- Lazy-load heavy client-only components (such as Leaflet maps) with `next/dynamic` (`{ ssr: false }`)
- Copy arrays before sorting (`[...list].sort()`) instead of calling `.sort()` in place so React state and TanStack Query cached arrays are never mutated (avoid `.toSorted()`, which is unpolyfilled)
- Use explicit ternaries (`count > 0 ? <Badge /> : null`) instead of `&&` when the condition can be `0` or `NaN`
- Never store request- or user-scoped mutable state at module scope during SSR/RSC
