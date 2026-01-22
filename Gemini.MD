# PROJECT CONSTITUTION: [Flows_Project]

## 1. NORTH STAR (CEL GŁÓWNY)
Stworzenie nowoczesnego Systemu Zarządzania Projektami (PMS) w architekturze "Agent-First". System ma umożliwiać zarządzanie zadaniami, projektami i wizualizację na wykresie Gantta/Osi Czasu.
Priorytet: Czystość kodu, Skalowalność, Autonomia Agenta.

## 2. TECH STACK (STOS TECHNOLOGICZNY)
- **Frontend:** React + Vite (TypeScript)
- **Styling:** Tailwind CSS (Mobile First)
- **State Management:** React Query (TanStack Query)
- **Database/Auth:** Supabase (via MCP)
- **Icons:** Lucide-React
- **Visualization:** react-calendar-timeline / date-fns

## 3. ARCHITECTURE & RULES (ZASADY)
### A. Framework DOE (Directive, Orchestration, Execution)
1. **Directive:** Wszystkie instrukcje biznesowe muszą być w `directives/*.md`.
2. **Orchestration:** Agent (Gemini) decyduje, jakich narzędzi użyć.
3. **Execution:** Skrypty w `execution/` muszą być deterministyczne.

### B. Protocol Zero
- Nigdy nie wypisuj kluczy API w czacie. Używaj `.env`.
- Przed napisaniem kodu sprawdź, czy plik już istnieje.
- **Check Tools First:** Zanim napiszesz nową funkcję, sprawdź, czy mamy do tego narzędzie w `execution/`.

### C. Vibe Coding Guidelines
- Kod ma być "Clean & Functional".
- Komentarze w kodzie w języku angielskim.
- Dokumentacja w języku polskim/angielskim.