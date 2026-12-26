# Plan krótkich testów z użytkownikami

**Cel:** sprawdzić, czy osoba, która widzi Reciptor pierwszy raz, potrafi wykonać główne zadania
bez pomocy, oraz zmierzyć ogólną użyteczność ankietą SUS.

## Uczestnicy

- 5–8 osób (już 5 osób wykrywa większość problemów użyteczności), różny poziom wprawy w gotowaniu i w technologii.
- Nie mogą to być osoby, które współtworzyły aplikację.
- Każdy uczestnik wyraża zgodę na udział. Zapisujemy tylko anonimowy numer (P1, P2, ...), bez danych osobowych.

## Przygotowanie

1. Uruchom aplikację (`pnpm dev`) na czystej bazie albo załóż osobne konto dla każdego uczestnika.
2. Ustaw w `apps/backend/.env` działający klucz Groq lub Gemini, żeby wyniki były prawdziwe (nie tylko tryb offline).
3. Przygotuj urządzenie z przeglądarką, zegar i kartkę z zadaniami (poniżej).

## Przebieg (ok. 15 minut na osobę)

1. Krótkie wprowadzenie (1 min): „Testujemy aplikację, nie Ciebie. Mów na głos, co myślisz. Nie podpowiadam".
2. Zadania (10 min) - obserwator mierzy czas i notuje, gdzie uczestnik się zawahał lub pomylił.
3. Ankieta SUS i pytania otwarte (4 min) - `sus-questionnaire.md`.

## Zadania

| #   | Zadanie                                                                                | Sukces, gdy...                               |
| --- | -------------------------------------------------------------------------------------- | -------------------------------------------- |
| 1   | Załóż konto i zaloguj się.                                                             | Uczestnik trafia na stronę generatora.       |
| 2   | Wygeneruj przepisy z trzech wybranych przez siebie składników.                         | Widzi wyniki i otwiera jeden z nich.         |
| 3   | Zapisz przepis, który Ci się podoba, i znajdź go na liście zapisanych.                 | Przepis widoczny w „Saved".                  |
| 4   | Dodaj do spiżarni dwa produkty, a potem sprawdź, jak zmienia się dopasowanie przepisu. | Zauważa wskaźnik „pantry match".             |
| 5   | Dodaj brakujące składniki przepisu do listy zakupów i oznacz jeden jako kupiony.       | Pozycja jest zaznaczona na liście zakupów.   |
| 6   | W historii znajdź przepis według kategorii lub poziomu trudności.                      | Lista jest przefiltrowana.                   |
| 7   | Usuń wybrany przepis z zapisanych.                                                     | Przepis znika z „Saved", zostaje w historii. |
| 8   | Wyloguj się.                                                                           | Uczestnik widzi ekran logowania.             |

## Co zapisujemy

- Czy zadanie ukończono samodzielnie (tak / z podpowiedzią / nie) i ile to trwało.
- Liczba błędów lub nieudanych kliknięć, cytaty uczestnika.
- Odpowiedzi SUS w `responses.csv` oraz odpowiedzi na pytania otwarte.

## Opracowanie wyników

```bash
pnpm test:sus:score docs/usability/responses.csv
```

Skrypt podaje wynik SUS każdej osoby oraz średnią, medianę, odchylenie standardowe i interpretację.
W pracy dyplomowej warto podać: liczbę uczestników, średni SUS z interpretacją, odsetek ukończonych zadań
oraz 3–5 najważniejszych problemów wraz z wprowadzonymi poprawkami.

> Uwaga: przy kilku osobach wynik SUS jest orientacyjny - nie przedstawiaj go jako istotnego statystycznie.
