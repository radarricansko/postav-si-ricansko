# Zkouška večera nanečisto (8. 12., vymyšlená data)

Řetěz doběhl bez pádu u všech sad (`komentare.js` do 0,3 s, `dil-data.js` 0,05 s, testy 28/28). Pravidla, plán a videa si ale neodpovídají.

| sada | komentářů / přihlášek | rozpoznáno přihlášek | domků / nerozpoznaných | obcí s domkem | opevnění při 1. vlně (nic/plot/zeď/věž/hrad/pevnost) | vypadlo po 1. vlně |
|---|---|---|---|---|---|---|
| 50 | 153 / 54 | 49 z 50 | 52 / 18 | 21 | 20/1/0/0/0/0 | 3 z 21 |
| 500 | 1 058 / 504 | 484 z 500 | 510 / 97 | 45 | 22/15/7/0/1/0 | 5 ze 45 |
| 2 000 | 4 600 / 2 004 | 1 906 z 2 000 | 2 044 / 375 | 46 | 2/18/14/6/5/1 | 5 ze 46 |

Den 1: nic. Den 2: mráz 1, zamrzá 17/43/33 obcí. Den 3: vánice (tabulka). Den 4, Bigfoot: sada 50 Kunice, sada 500 **Říčany** (162 hráčů, 22 hlasů), sada 2 000 nikdo.

## Chyby podle závažnosti

1. **Pevná data.** `web/kalamita.js:6–16` (plán 8.–18. 12.), `komentare.yml:32`, `dil.yml:34`, `komentare.js:183,410`. Při startu 15. 12. beze změny: první večer mráz 4, druhý večer vypadne 22 ze 44 obcí, čtvrtý den je vítěz, `den_hry` začíná na 8.
2. **Videa kalamity nejedou z dat.** `dil-2k.json:11` a `dil-3k.json:11` mají `data: ukazka-svet.json` a `render.js:85` mu dá přednost před `--data`. Čísla jsou natvrdo (`dil-2k.json:35` „přes tisíc lidí“, `dil-3k.json:35,94` „Devět… Čtyřicet tři“; vypadly 3/5/5). Stejně nové `dil-2s`/`3s`. `dil-data.js` kalamitu nezná. `--dil 2` a `3` podle `docs/spusteni.md:24,39` vrátí bez chyby starý příběh („Náš stát má jméno“).
3. **Plán je o den za scénáři.** Díl 3 hlásí výsledky vánice a vyzývá k hlasu pro Bigfoota; plán má vánici až večer dne 3 a Bigfoota den 4. Hlasy do uzávěrky dne 3 se zahodí (`kalamita.js:81`): 5 / 60 / 204 hlasů.
4. **Špatně napsaný hlas je přihláška.** „big foot - X“, „bigfut X“, „X bigfoot“ (`komentare.js:55`): nehráč dostane domek v obci, kterou chtěl zničit, hráč jí přidá bod. Nechtěných domků 3 / 25 / 99.
5. **Bigfoot.** Ubrání se jen ochrana ≥ 8 (`kalamita.js:33,84`). V sadách 50 a 500 nikdo; v sadě 500 padly 4. den Říčany (32 % hráčů). V sadě 2 000 se ubránily a nevypadl nikdo.
6. **Zaniklá obec dál přijímá hráče** (`komentare.js:157–163`): 302 nových dostalo domek, mrtvá obec má pevnost a `dil-data.js` ji hlásí jako největší.
7. **Body jdou jmenované obci, ne obci autora** (`komentare.js:150`). Jeden účet s 30 komentáři: Jevany (2 hráči) vyhrály sadu 50 nad Říčany (15).
8. **Remízy řeší abeceda** (`kalamita.js:92`): v sadě 50 tak vypadly všechny tři obce.
9. **Nerozpoznané mají strop 200** (`komentare.js:19,165`): v sadě 2 000 jich 175 není v souboru ani v logu. Překlepy projdou 3 z 82, `#VelkePopovice` ne.
10. **Filtr nicků** (`obce-aliasy.json:15`) tiše odmítl `picasso`, `essex`, `smrdoch`.
11. Díl bez hashtagu: web se nepřeklopí, komentáře pod ním se nečtou (268 hráčů místo 405).
12. Drobnosti: `tools/ig/README.md:13` (start 16. 11.), `CLAUDE.md:31` (testů je 28), `obci_zivych` v `dil-data.js:20` znamená „≥ 5 hráčů“.

## Rozhodnout musí majitel

- Datum startu; plán počítat od `START_DATE`?
- Rytmus: plán má 11 dní, scénáře čekají vánici o den dřív.
- Bigfoot: vždy jedna obec, nebo obrana? Smí padnout největší? Hlasují nehráči?
- Zaniklá obec: brát nové hráče?
- Body: obci autora, nebo jmenované? Strop na účet?
- Prahy: při 50 hráčích jediný plot.
- Rozstřel při shodě.

## Nevyzkoušeno

- Skutečné Instagram API a GitHub workflow (commit, nasazení, souběh): zakázáno zadáním. `world-live.json` a `navrhy/` prošly jen s podvrženým `fetch`; tam fungují.
- Render videa, režie a zobrazení ve hře: mimo zadání.
- Rozložení hráčů a podíl překlepů jsou můj odhad.

Podklady: `/tmp/zkouska/`.
