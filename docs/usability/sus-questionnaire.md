# Kwestionariusz SUS (System Usability Scale)

Wypełnia uczestnik **zaraz po wykonaniu zadań**, bez długiego zastanawiania się nad odpowiedzią.
Skala: **1 = zdecydowanie się nie zgadzam**, 2, 3, **4**, **5 = zdecydowanie się zgadzam**.

| #   | Stwierdzenie                                                                                | 1   | 2   | 3   | 4   | 5   |
| --- | ------------------------------------------------------------------------------------------- | --- | --- | --- | --- | --- |
| 1   | Myślę, że chciałbym/chciałabym często korzystać z tego systemu.                             | ☐   | ☐   | ☐   | ☐   | ☐   |
| 2   | Uważam, że system jest niepotrzebnie skomplikowany.                                         | ☐   | ☐   | ☐   | ☐   | ☐   |
| 3   | Uważam, że system jest łatwy w użyciu.                                                      | ☐   | ☐   | ☐   | ☐   | ☐   |
| 4   | Myślę, że potrzebował(a)bym pomocy technicznej, aby móc korzystać z tego systemu.           | ☐   | ☐   | ☐   | ☐   | ☐   |
| 5   | Uważam, że różne funkcje systemu są dobrze zintegrowane.                                    | ☐   | ☐   | ☐   | ☐   | ☐   |
| 6   | Uważam, że w systemie jest zbyt wiele niespójności.                                         | ☐   | ☐   | ☐   | ☐   | ☐   |
| 7   | Wyobrażam sobie, że większość osób bardzo szybko nauczy się korzystać z tego systemu.       | ☐   | ☐   | ☐   | ☐   | ☐   |
| 8   | Uważam, że korzystanie z systemu jest bardzo uciążliwe.                                     | ☐   | ☐   | ☐   | ☐   | ☐   |
| 9   | Czułem/czułam się bardzo pewnie, korzystając z systemu.                                     | ☐   | ☐   | ☐   | ☐   | ☐   |
| 10  | Musiałem/musiałam nauczyć się wielu rzeczy, zanim mogłem/mogłam zacząć korzystać z systemu. | ☐   | ☐   | ☐   | ☐   | ☐   |

## Pytania otwarte (opcjonalnie)

1. Co było najbardziej pomocne lub przyjemne?
2. Co sprawiało trudność lub było niejasne?
3. Czego brakowało?

## Jak liczyć wynik

- Pytania nieparzyste (1, 3, 5, 7, 9): punkty = odpowiedź − 1.
- Pytania parzyste (2, 4, 6, 8, 10): punkty = 5 − odpowiedź.
- Suma punktów × 2,5 daje wynik 0–100 (to **nie** są procenty).
- Średnia 68 uznawana jest za przeciętną; powyżej 80 to bardzo dobry wynik.

Wyniki zapisz w `responses.csv` (format jak w `responses.example.csv`) i policz poleceniem:

```bash
pnpm test:sus:score docs/usability/responses.csv
```
