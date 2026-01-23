# Przewodnik Programisty FlowsForge PMS

Dokument ten opisuje standardy kodowania, struktury i najlepsze praktyki przyjęte w projekcie.

## 1. Standardy Dokumentacji (JSDoc)
Każdy komponent i funkcja publiczna musi posiadać blok komentarza JSDoc.

### Komponenty
```tsx
/**
 * Krótki opis co robi komponent
 * 
 * Szczegółowy opis funkcjonalności, kontekstu i ważnych informacji.
 * 
 * @component
 * @example
 * ```tsx
 * <Button variant="primary">Click me</Button>
 * ```
 */
```

### Funkcje
```ts
/**
 * Opis działania funkcji
 * 
 * @param {string} arg1 - Opis argumentu 1
 * @returns {number} Opis wartości zwracanej
 */
```

## 2. TypeScript Best Practices

### Typowanie
- **Zawsze** definiuj typy zwracane przez funkcje (np. `: JSX.Element`, `: void`, `: Promise<boolean>`).
- Unikaj `any`. Używaj `unknown` z type guards, jeśli typ jest niepewny.
- Używaj `interface` dla definicji obiektów (propsy, stany).

```ts
// ŹLE
const MyComponent = ({ data }) => { ... }

// DOBRZE
interface MyComponentProps {
    data: string;
}
const MyComponent = ({ data }: MyComponentProps): ReactElement => { ... }
```

### Importy
- Używaj `import type { ... }` gdy importujesz tylko typy, co ułatwia tree-shaking.

```ts
import { useState, type ReactElement } from 'react';
```

## 3. Struktura Projektu

- `/src/components` - reużywalne komponenty UI (np. `LoadingSpinner`, `Button`)
- `/src/pages` - główne widoki (strony) aplikacji
- `/src/lib` - logika biznesowa, api, walidatory niezależne od Reacta
- `/src/context` - React Context Providers (stan globalny)

## 4. Dostępność (Accessibility/a11y)
Wszystkie interaktywne elementy muszą być dostępne:

- Formularze muszą mieć `aria-label` lub opisywane labele.
- Ikony muszą mieć `aria-hidden="true"` jeśli są tylko dekoracją, lub opis jeśli niosą znaczenie.
- Stany ładowania muszą używać `role="status"`.

## 5. Obsługa Błędów
- Zawsze obsługuj promise rejection (`try/catch` lub callbacks).
- Wyświetlaj user-friendly błędy w UI, nigdy surowe stack trace'y.
- Używaj `console.error` tylko do logowania deweloperskiego.

## 6. Bezpieczeństwo
- Wszystkie inputy użytkownika muszą być sanityzowane przed użyciem (chociaż React robi to domyślnie przy renderowaniu).
- Hasła muszą być walidowane przez `validatePassword` z `lib/validation.ts`.
- Rate limiting jest zaimplementowany po stronie klienta dla UX, ale backend (Supabase) ma ostateczny głos.
