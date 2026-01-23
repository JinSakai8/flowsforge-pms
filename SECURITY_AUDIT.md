# 🔒 AUDIT BEZPIECZEŃSTWA - FlowsForge PMS

**Data audytu:** 2026-01-22  
**Status:** 🔴 KRYTYCZNE LUKI WYKRYTE

---

## 🚨 KRYTYCZNE (wymagają natychmiastowej naprawy)

### 1. ❌ **BRAK ROW LEVEL SECURITY (RLS)**
**Lokalizacja:** Baza danych Supabase  
**Impact:** 🔴 CRITICAL - Całkowity brak izolacji danych użytkowników

**Problem:**
- Każdy zalogowany użytkownik może odczytać WSZYSTKIE projekty i zadania w systemie
- Użytkownik może modyfikować/usuwać projekty innych użytkowników
- Brak weryfikacji własności zasobów

**Rozwiązanie:**
Należy włączyć RLS i dodać polityki w Supabase:

```sql
-- 1. Włącz RLS na tabelach
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- 2. Polityki dla PROJECTS
CREATE POLICY "Users can view own projects" ON projects
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own projects" ON projects
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects" ON projects
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects" ON projects
    FOR DELETE USING (auth.uid() = user_id);

-- 3. Polityki dla TASKS
CREATE POLICY "Users can view tasks from own projects" ON tasks
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM projects 
            WHERE projects.id = tasks.project_id 
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert tasks to own projects" ON tasks
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM projects 
            WHERE projects.id = tasks.project_id 
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update tasks in own projects" ON tasks
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM projects 
            WHERE projects.id = tasks.project_id 
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete tasks from own projects" ON tasks
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM projects 
            WHERE projects.id = tasks.project_id 
            AND projects.user_id = auth.uid()
        )
    );
```

---

### 2. ❌ **Brak walidacji hasła**
**Lokalizacja:** `src/pages/Signup.tsx`, `src/pages/Login.tsx`  
**Impact:** 🔴 HIGH - Słabe hasła mogą być łatwo złamane

**Problem:**
- Brak minimalnej długości hasła
- Brak sprawdzania złożoności
- Brak komunikatu o wymaganiach

**Rozwiązanie:** Dodać walidację (implementacja poniżej)

---

### 3. ❌ **Brak rate limiting na logowanie**
**Lokalizacja:** `src/pages/Login.tsx`  
**Impact:** 🟡 MEDIUM - Możliwość ataków brute force

**Problem:**
- Brak ograniczenia liczby prób logowania
- Możliwość ataku brute-force

**Rozwiązanie:**
- Supabase ma wbudowane rate limiting (domyślnie ~60 req/min)
- Dodatkowo można dodać opóźnienie po nieudanym logowaniu client-side

---

## 🟡 WYSOKIE (powinny być naprawione szybko)

### 4. ⚠️ **Brak input sanitization**
**Lokalizacja:** Wszystkie formularze  
**Impact:** 🟡 MEDIUM - Potencjalny XSS

**Problem:**
- Brak sanityzacji wejść użytkownika
- React chroni przed XSS domyślnie, ale warto dodać dodatkową warstwę

**Rozwiązanie:** Dodać bibliotekę DOMPurify dla szczególnie wrażliwych pól

---

### 5. ⚠️ **Duplikacja importu react-router-dom**
**Lokalizacja:** `src/pages/Login.tsx` linia 4 i 6  
**Impact:** 🟢 LOW - Błąd stylu kodu

```tsx
// ❌ Złe
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';

// ✅ Dobre
import { useNavigate, Link } from 'react-router-dom';
```

---

### 6. ⚠️ **Brak obsługi timeout sesji**
**Lokalizacja:** `src/context/AuthContext.tsx`  
**Impact:** 🟡 MEDIUM

**Problem:**
- Brak automatycznego wylogowania po wygaśnięciu sesji
- Użytkownik może nie być świadomy, że sesja wygasła

**Rozwiązanie:** Dodać listener na `TOKEN_REFRESHED` event

---

## 🟢 NISKIE (dobre praktyki)

### 7. 💡 **Brak Content Security Policy**
**Lokalizacja:** `index.html`  
**Rekomendacja:** Dodać CSP headers

### 8. 💡 **Hasła w plain text w formularzu**
**Problem:** Nie używamy `autocomplete="new-password"` dla nowych haseł  
**Rozwiązanie:** Dodać odpowiednie atrybuty autocomplete

### 9. 💡 **Brak HTTPS enforcement**
**Rekomendacja:** Upewnić się, że produkcja używa HTTPS

### 10. 💡 **Console.log w produkcji**
**Problem:** Brak narzędzi do usuwania console.log w buildzie produkcyjnym  
**Rozwiązanie:** Dodać plugin do Vite

---

## ✅ DOBRE PRAKTYKI (już zaimplementowane)

✓ `.env` jest w `.gitignore`  
✓ Używanie VITE_ prefix dla zmiennych środowiskowych  
✓ Walidacja obecności kluczy Supabase przed inicjalizacją  
✓ Używanie TypeScript dla type safety  
✓ Protected routes dla autoryzacji  
✓ React Query dla cache'owania  

---

## 📋 PLAN NAPRAWY (priorytet)

1. **NATYCHMIAST:** Włączyć RLS w Supabase
2. **DZISIAJ:** Dodać walidację hasła
3. **DZISIAJ:** Naprawić duplikację importów
4. **W TYM TYGODNIU:** Dodać rate limiting UI
5. **W TYM TYGODNIU:** Dodać obsługę wygasłych sesji
6. **NICE TO HAVE:** CSP headers, autocomplete attributes

---

## 🔧 KOMENDY DO WYKONANIA

### W Supabase SQL Editor:
Uruchom plik `supabase_rls_policies.sql` (zostanie utworzony)

### W kodzie:
Skopiuj poprawione pliki z katalogu `src/` (zostaną zaktualizowane)
