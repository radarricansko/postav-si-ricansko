# Vánoční kalamita na Říčansku: scénáře dílů 2–10

Návrh k doladění s Matym. Díl 1 je schválený (`tools/video/dily/dil-1s.json`) a tady není. Styl je stejný: reality show o přežití, hlas moderátora, krátké úsečné věty, tykání. Všechno je fikce: žádné strany, starostové ani radnice, žádné chráněné postavy.

Podrobný rozpis dílu 2 a 3 záběr po záběru s ukázkovými čísly je v `/tmp/komise3/dil23.md` (mimo repo).

## Jak to číst

- **Řádek hlasu = jeden záběr.** Uvnitř řádku nejsou čárky, jen tečky. Díl má 9–11 řádků a 50–64 slov (proměnná = jedno slovo).
- **První řádek je háček** a musí zaznít do 1,5 s.
- **`{{proměnná}}`** se doplní ze skutečných výsledků po uzávěrce v 17:00. Obce jsou ve větách vždy v 1. pádě, aby se nemusely skloňovat.
- **Věty s počty** jsou psané pro 5 a víc („{{pocet_padlych}} obcí“). Když vyjde 2–4, přepsat na „obce“.
- **Nadpis:** nejvýš 4 slova, jedno zvýrazněné hvězdičkami.
- **Sníh:** v dílu 2 je jen v záběrech, kde hlas mluví o vánici. Od dílu 3 je sníh v každém záběru, mráz díl od dílu sílí a nikdy netaje.
- **Opevnění:** věta o hradbách má vždy záběr zblízka na hradbu.
- **Příšera** v obraze chodí krajinou. U každého dílu s příšerou jsou řádky, kde je vidět, jak jde.
- **Časování:** díl vyjde ráno, komentáře se počítají do 17:00, vánice nebo příšera udeří večer a výsledek je v dalším dílu. Hlas proto říká „dnes večer“.
- **Jedna výzva na díl.** Sudé díly (2, 4, 6, 8): napiš svou obec. Liché (3, 5, 7, 9): hlasuj o příšeře. Díl 10: hlasuj o vítězi.
- **Popisek** vždy končí `#postavsiricansko`, jinak se komentáře pod dílem nenačtou.

## Proměnné

| proměnná | co to je |
|---|---|
| `{{pocet}}` | obyvatel na ostrově |
| `{{pocet_padlych}}` | kolik obcí vzala poslední vánice |
| `{{obci_ve_hre}}` | kolik obcí ještě stojí |
| `{{padla_1}}` `{{padla_2}}` `{{padla_3}}` | tři padlé obce (největší z padlých) |
| `{{obet}}` | obec, kterou odnesla příšera |
| `{{hlasu}}` | kolik hlasů oběť dostala |
| `{{top1}}` | obec s nejvíc obyvateli |
| `{{opevneni_top1}}` | její opevnění ve 4. pádě (plot, zeď, věž, hrad, pevnost) |
| `{{ohrozena_1}}` `{{ohrozena_2}}` | dvě živé obce nejblíž vypadnutí |
| `{{zachranena}}` | obec, která vánici přežila nejtěsněji |
| `{{padne_dnes}}` | kolik obcí vezme dnešní vánice (z plánu) |
| `{{prezila_1}}`–`{{prezila_4}}` | čtyři obce po poslední vánici |
| `{{finalista_1}}`–`{{finalista_3}}` | tři finalisté |
| `{{vitez}}` | vítěz |

Ve výrobě dílů dnes existuje jen `pocet`, `top1` a `obci_zivych`. Ostatní je potřeba doplnit.

## Přehled dílů

| díl | den | co se stane | výzva dne | obcí ve hře (orientačně) |
|---|---|---|---|---|
| 2 | den 2 | Zima přichází. Opevnění a doplňky. Večer 1. vánice. Náznak příšery. | napiš svou obec | 52 → 43 |
| 3 | den 3 | Výsledky 1. vánice. Přichází Bigfoot. | `bigfoot - obec` | 43 → 42 |
| 4 | den 4 | Koho odnesl Bigfoot. Večer 2. vánice. | napiš svou obec | 42 → 31 |
| 5 | den 5 | Výsledky 2. vánice. Přichází Zlý sněhulák. | `sněhulák - obec` | 31 → 30 |
| 6 | den 6 | Koho zavalil sněhulák. Večer 3. vánice. | napiš svou obec | 30 → 18 |
| 7 | den 7 | Výsledky 3. vánice. Přichází Obří kapr. | `kapr - obec` | 18 → 17 |
| 8 | den 8 | Koho spolkl kapr. Večer poslední vánice. | napiš svou obec | 17 → 4 |
| 9 | den 9 | Výsledky 4. vánice. Přichází Ledový golem. | `golem - obec` | 4 → 3 |
| 10 | den 10 | Finále. Tři obce a jeden vítěz. | napiš finalistu | 3 → 1 |

**Počty.** Aby po golemovi zbyly tři obce, musí čtyři vánice dohromady vzít 45 obcí (52 − 4 příšery − 3 finalisté). Tabulka počítá 9, 11, 12 a 13. Kód (`web/kalamita.js`) má zatím jiný plán: 11 dní, Bigfoot dvakrát, ostatní příšery v něm nejsou a vánice berou podíl ze zbylých obcí.

## Pravidla hry v dílech

**Dům a opevnění.** První komentář účtu s názvem obce = dům. Jeden účet = jeden dům. Opevnění podle obyvatel: plot 5, zeď 15, věž 40, hrad 100, pevnost 250.

**Doplňky.** Každý další komentář s názvem obce od účtu, který už dům má, je 1 bod pro tu obec. Body odemykají doplňky samy a v pevném pořadí. Divák si doplněk nevybírá a nepíše jeho název. Cena = základ + příplatek × počet obyvatel obce.

| # | doplněk | co je vidět na mapě | základ | za obyvatele |
|---|---|---|---|---|
| 1 | 🧥 Bundy pro všechny | obchod s cedulí FREE BUNDY a názvem obce | 10 | 1 |
| 2 | 🧱 Zateplení domů | jiná fasáda domků | 20 | 2 |
| 3 | 🔥 Oheň v každém domě | kouř z komínů | 35 | 3 |
| 4 | 🍷 Společný svařák | stánek se svařákem | 50 | 4 |
| 5 | ✨ Vánoční světýlka | světelné řetězy na domcích | 70 | 5 |
| 6 | 🚜 Sněhová fréza | rolba na silnici | 100 | 7 |
| 7 | 🪵 Kamna na návsi | táborák u návsi | 140 | 9 |
| 8 | 🎅 Vánoční duch obce | betlém a hvězdy nad obcí | 200 | 12 |

Příklad: obec s 20 obyvateli potřebuje na bundy 30 komentářů, na zateplení dalších 60. Vánice bere obce s nejnižší ochranou (opevnění + doplňky), při shodě tu s méně body a pak s méně obyvateli.

**Hlasování o příšeře**

```
bigfoot - obec
sněhulák - obec
kapr - obec
golem - obec
```

- Píšeš obec, kterou má příšera vzít. Ne tu svoji.
- Hlasuje se v den příšery do 17:00, pod kterýmkoli dílem.
- Projde to i bez háčků, bez pomlčky a s velkými písmeny (`Bigfoot Mukařov`).
- Hlas není přihláška: dům za něj nevznikne a body obci nepřidá.
- Hlasovat můžou i lidé z obcí, které už vypadly.
- Domky nemažeme. Z obce zbydou ruiny se jmény.

Stav v kódu, který se s tímhle rozchází, je v oddílu „Co je potřeba rozhodnout“.

---

## Díl 2: Zima přichází

- **Háček:** „Večer padnou první obce.“
- **Nadpis:** Večer padnou *první* obce
- **Délka:** 11 řádků, 51 slov

| # | hlas | nadpis | záběr |
|---|---|---|---|
| 1 | Večer padnou první obce. | Večer padnou *první* obce | nejslabší obec, ostrý nájezd z výšky na pár domků bez plotu; červený štítek „{{ohrozena_1}} · bez opevnění“; bez sněhu |
| 2 | Na ostrov jde první vánice. | První *vánice* | severní pobřeží s majákem, nízký let před bílou stěnou sněhu; sníh ano; štítek „DNES 17:00“ |
| 3 | Je nás už {{pocet}}. | Už je *nás* | střed ostrova, klesání nad obce; počítadlo obyvatel; bez sněhu |
| 4 | Přežijí jen opevněné obce. | Jen *opevněné* přežijí | hradba zvenku, nízký boční průjezd podél zdi |
| 5 | Pět lidí plot. Patnáct zeď. Čtyřicet věž. | Plot. Zeď. *Věž* | jedno místo u brány, kamera couvá, opevnění se na každé číslo přestaví; čísla 5, 15, 40 |
| 6 | Sto lidí má hrad. | 100 = *hrad* | {{top1}}, oblet nárožní věže zdola nahoru; štítek „{{top1}} · hrad“ |
| 7 | Další komentáře odemykají doplňky. | Komentář = *doplněk* | přelet přes hradbu na náves; dva štítky „💬 Říčany“ pod sebou |
| 8 | Bundy. Oheň. Svařák. | Bundy. Oheň. *Svařák* | tři ostré střihy: obchod FREE BUNDY, kouř z komínů, stánek se svařákem |
| 9 | Napiš svou obec do komentáře. Klidně znovu. | Napiš svou *obec* | domek zblízka, pomalý odjezd ke hradbě; komentář se píše po písmenech, pak podruhé |
| 10 | Počítá se každý komentář. | Každý se *počítá* | stoupání nad obec, celá hradba v obraze; počítadlo +1 +1 +1; FOLLOW |
| 11 | A z lesa někdo jde. | Kdo to *je*? | severní les ve vánici, kamera stojí; tmavá silueta bez očí jde mezi stromy, 1,5 s; sníh ano; díl tím končí |

- **Výzva:** napiš do komentáře svou obec. Kdo už dům má, píše ji znovu.
- **Popisek:** Dnes v 17:00 je uzávěrka a večer přijde na ostrov první vánice. Nejslabší obce vypadnou. Napiš do komentáře svou obec. Kdo už dům má, píše ji znovu: každý komentář je bod na doplňky. #postavsiricansko
- **Poznámka:** řádek 6 se vypustí, když žádná obec nemá 100 obyvatel.

## Díl 3: První vánice a Bigfoot

- **Háček:** „{{pocet_padlych}} obcí je pryč.“
- **Nadpis:** *{{pocet_padlych}}* obcí pryč
- **Délka:** 11 řádků, 50 slov

| # | hlas | nadpis | záběr |
|---|---|---|---|
| 1 | {{pocet_padlych}} obcí je pryč. | *{{pocet_padlych}}* obcí pryč | bílý ostrov, ostrý pád z výšky ke středu; velké číslo se znaménkem minus |
| 2 | První vánice je zasypala sněhem. | Vánice *udeřila* | ruiny padlé obce, nízký rychlý přelet přes závěje, trčí komíny a jmenovky |
| 3 | {{padla_1}}. {{padla_2}}. {{padla_3}}. | *Padly* | tři ostré střihy na ruiny, štítek se jménem se přeškrtne |
| 4 | Ve hře zůstává {{obci_ve_hre}} obcí. | Zbývá *{{obci_ve_hre}}* | {{top1}}, oblet zasněžené hradby, svítí okna; číslo |
| 5 | Jenže z lesa právě někdo vyšel. | Z lesa *někdo* vyšel | okraj severního lesa, kamera u země jede po obřích stopách k postavě; Bigfoot zády vychází na pole |
| 6 | Bigfoot. | *BIGFOOT* | pole, podhled zepředu, kamera couvá; Bigfoot jde přímo na kameru |
| 7 | Jde přes ostrov a hledá obec. | Hledá *obec* | široký boční záběr z výšky; Bigfoot kráčí kolem obce s hradbou, je vyšší než věž, za ním stopy |
| 8 | Jednu obec dnes večer odnese. | Jednu *odnese* | zevnitř obce vzhůru; Bigfoot dojde k hradbě a nakloní se nad střechy; obec bez jména |
| 9 | Kterou? Rozhodneš ty. | Rozhodneš *ty* | ostrov shora, zaměřovač skáče mezi živými obcemi |
| 10 | Napiš bigfoot a obec která má zmizet. | Koho pošleš *pryč*? | ostrov shora; komentář se píše po písmenech „💬 bigfoot - (obec)“ |
| 11 | Zítra ráno uvidíš koho odnesl. | Zítra: koho *odnesl* | pláň; Bigfoot zády odchází do vánice; dole zůstává vzor komentáře a FOLLOW |

- **Výzva:** napiš `bigfoot - obec` (obec, kterou má odnést).
- **Popisek:** První vánice vzala {{pocet_padlych}} obcí, padly i {{padla_1}}, {{padla_2}} a {{padla_3}}. A z lesa vyšel Bigfoot. Napiš „bigfoot - obec“ a rozhodni, kterou večer odnese. Svoji tam nepiš. Hlasuje se do 17:00. #postavsiricansko

## Díl 4: Koho odnesl Bigfoot

- **Háček:** „Bigfoot si vybral.“
- **Nadpis:** Koho *odnesl*?
- **Délka:** 11 řádků, 51 slov

| # | hlas | nadpis | záběr |
|---|---|---|---|
| 1 | Bigfoot si vybral. | Koho *odnesl*? | Bigfoot zády kráčí zasněženým polem k obci, kamera jede těsně za ním |
| 2 | Dostal od vás {{hlasu}} hlasů. | *{{hlasu}}* hlasů | ostrov shora; číslo nabíhá, kolem bubliny komentářů |
| 3 | Nejvíc jich měla {{obet}}. | *{{obet}}* | {{obet}} zblízka, ostrý nájezd; stín Bigfoota přejede domky; štítek se jménem |
| 4 | Odnesl ji celou do lesa. | Je *pryč* | široký záběr; Bigfoot odchází k lesu s domky v náručí, za ním ruiny a stopy |
| 5 | Ve hře zůstává {{obci_ve_hre}} obcí. | Zbývá *{{obci_ve_hre}}* | ostrov shora, živé obce svítí; číslo |
| 6 | Dnes večer přijde druhá vánice. | Druhá *vánice* | pobřeží, stěna sněhu nad mořem, vyšší než minule; štítek „DNES 17:00“ |
| 7 | Silnější než ta první. | *Silnější* | vánice pohltí maják a loďky, kamera před ní couvá |
| 8 | Nejsilnější hradby má {{top1}}. | Nejsilnější *hradby* | {{top1}}, nízký oblet zasněžené hradby a věže; štítek s opevněním |
| 9 | Na hraně je {{ohrozena_1}} a {{ohrozena_2}}. | Na *hraně* | dva střihy na slabé obce bez hradeb; červené štítky s počtem obyvatel |
| 10 | Napiš svou obec a zavolej sousedy. | Napiš svou *obec* | domek zblízka, přibude vedle něj další a zeď se prodlouží; komentář se píše po písmenech |
| 11 | Každý komentář se počítá. | Každý se *počítá* | stoupání nad obec; počítadlo +1 +1 +1; FOLLOW |

- **Výzva:** napiš do komentáře svou obec.
- **Popisek:** Bigfoot odnesl obec {{obet}}. Dnes večer přijde druhá vánice a je silnější. Napiš svou obec a pošli reel sousedům, uzávěrka je v 17:00. #postavsiricansko

## Díl 5: Druhá vánice a Zlý sněhulák

- **Háček:** „Druhá vánice byla horší.“
- **Nadpis:** Dalších *{{pocet_padlych}}* pryč
- **Délka:** 11 řádků, 53 slov

| # | hlas | nadpis | záběr |
|---|---|---|---|
| 1 | Druhá vánice byla horší. | Byla *horší* | ostrov skoro celý bílý, ostrý pád z výšky |
| 2 | Pod sněhem zmizelo dalších {{pocet_padlych}} obcí. | Dalších *{{pocet_padlych}}* pryč | rychlý přelet přes řadu ruin; číslo |
| 3 | {{padla_1}}. {{padla_2}}. {{padla_3}}. | *Padly* | tři ostré střihy na ruiny, štítky se přeškrtnou |
| 4 | {{zachranena}} přežila jen těsně. | Jen *těsně* | {{zachranena}}, zeď napůl zavátá, v oknech se svítí; pomalý průjezd podél zdi |
| 5 | Ve hře zůstává {{obci_ve_hre}} obcí. | Zbývá *{{obci_ve_hre}}* | ostrov shora, živé obce svítí; číslo |
| 6 | A z kopce se něco valí. | Co to *je*? | svah nad obcí, kamera u země; shora se blíží velká bílá koule a nabaluje sníh |
| 7 | Zlý sněhulák. | Zlý *sněhulák* | podhled zepředu; sněhulák se zvedne z koule a jde na kameru |
| 8 | Kutálí se přes ostrov a roste. | Pořád *roste* | široký boční záběr; sněhulák jde krajinou kolem obce, nechává za sebou brázdu |
| 9 | Jednu obec dnes večer zavalí. | Jednu *zavalí* | zevnitř obce vzhůru; sněhulák se zastaví nad hradbou; obec bez jména |
| 10 | Napiš sněhulák a obec která má zmizet. | Koho pošleš *pryč*? | ostrov shora; komentář se píše po písmenech „💬 sněhulák - (obec)“ |
| 11 | Zítra ráno uvidíš kterou zavalil. | Zítra: koho *zavalil* | sněhulák zády odchází do vánice; dole vzor komentáře a FOLLOW |

- **Výzva:** napiš `sněhulák - obec`.
- **Popisek:** Pod sněhem je dalších {{pocet_padlych}} obcí a z kopce se valí Zlý sněhulák. Napiš „sněhulák - obec“ a vyber, kterou večer zavalí. Svoji tam nepiš. Do 17:00. #postavsiricansko

## Díl 6: Koho zavalil sněhulák

- **Háček:** „Sněhulák už někoho zavalil.“
- **Nadpis:** Koho *zavalil*?
- **Délka:** 11 řádků, 55 slov

| # | hlas | nadpis | záběr |
|---|---|---|---|
| 1 | Sněhulák už někoho zavalil. | Koho *zavalil*? | sněhulák jde krajinou k obci, kamera z boku jede s ním |
| 2 | Nejvíc hlasů dostala {{obet}}. | *{{obet}}* | {{obet}} zblízka, ostrý nájezd; štítek se jménem a počtem hlasů |
| 3 | Zbyla z ní jedna velká koule. | Jedna velká *koule* | na místě obce obří sněhová koule, trčí z ní komíny; oblet |
| 4 | Sněhulák se kutálí zpátky do kopců. | Je *pryč* | široký záběr; sněhulák odchází do svahu, za ním brázda |
| 5 | Ve hře zůstává {{obci_ve_hre}} obcí. | Zbývá *{{obci_ve_hre}}* | ostrov shora, živé obce svítí; číslo |
| 6 | Vede {{top1}} a má už {{opevneni_top1}}. | Vede *{{top1}}* | {{top1}}, pomalý oblet hradby a věží zblízka; koruna nad obcí |
| 7 | Dnes večer přijde třetí vánice. | Třetí *vánice* | pobřeží, tmavá stěna sněhu nad mořem; štítek „DNES 17:00“ |
| 8 | Vezme dalších {{padne_dnes}} obcí. | Vezme *{{padne_dnes}}* obcí | ostrov shora, nejslabší obce červeně blikají; číslo |
| 9 | Na hraně je {{ohrozena_1}} a {{ohrozena_2}}. | Na *hraně* | dva střihy na slabé obce; červené štítky s počtem obyvatel |
| 10 | Napiš svou obec a zavolej sousedy. | Napiš svou *obec* | domek zblízka, zeď se prodlouží; komentář se píše po písmenech |
| 11 | Rozhoduje každý komentář. | Každý se *počítá* | stoupání nad obec; počítadlo +1 +1 +1; FOLLOW |

- **Výzva:** napiš do komentáře svou obec.
- **Popisek:** Sněhulák zavalil obec {{obet}}. Dnes večer přijde třetí vánice a vezme dalších {{padne_dnes}} obcí. Napiš svou obec a označ sousedy, uzávěrka je v 17:00. #postavsiricansko

## Díl 7: Třetí vánice a Obří kapr

- **Háček:** „Půlka ostrova zamrzla.“
- **Nadpis:** Zbývá *{{obci_ve_hre}}* obcí
- **Délka:** 10 řádků, 50 slov

| # | hlas | nadpis | záběr |
|---|---|---|---|
| 1 | Půlka ostrova zamrzla. | Půlka je *pryč* | ostrov z výšky, zamrzlá část namodralá, živá svítí; ostrý pád dolů |
| 2 | Třetí vánice vzala {{pocet_padlych}} obcí. | Dalších *{{pocet_padlych}}* pryč | rychlý přelet přes ruiny obalené ledem; číslo |
| 3 | {{padla_1}}. {{padla_2}}. {{padla_3}}. | *Padly* | tři ostré střihy na ruiny, štítky se přeškrtnou |
| 4 | Drží se už jen {{obci_ve_hre}}. | Zbývá *{{obci_ve_hre}}* | živá obec, oblet zasněžené hradby; číslo |
| 5 | A moře u pobřeží se hýbe. | Co to *je*? | pobřeží s majákem a krami, kamera nízko nad vodou; pod ledem jede obří stín |
| 6 | Obří kapr. | Obří *kapr* | kapr prorazí led a vyleze na pláž, podhled zepředu |
| 7 | Vylezl na břeh a jde k obcím. | Jde k *obcím* | široký boční záběr z výšky; kapr se sune krajinou od pobřeží, za ním mokrá stopa |
| 8 | Jednu obec dnes večer spolkne. | Jednu *spolkne* | zevnitř obce vzhůru; kapr se zastaví nad hradbou, tlama dokořán; obec bez jména |
| 9 | Napiš kapr a obec která má zmizet. | Koho pošleš *pryč*? | ostrov shora; komentář se píše po písmenech „💬 kapr - (obec)“ |
| 10 | Zítra ráno uvidíš kterou měl k večeři. | Zítra: koho *spolkl* | kapr zády odchází do vánice; dole vzor komentáře a FOLLOW |

- **Výzva:** napiš `kapr - obec`.
- **Popisek:** Na ostrově zbývá {{obci_ve_hre}} obcí a z moře vylezl Obří kapr. Napiš „kapr - obec“ a rozhodni, kterou večer spolkne. Svoji tam nepiš. Do 17:00. #postavsiricansko
- **Poznámka:** háček platí, když je pryč aspoň polovina obcí (podle plánu ano). Jinak: „Ostrov mizí pod ledem.“

## Díl 8: Koho spolkl kapr

- **Háček:** „Kapr je po večeři.“
- **Nadpis:** Koho *spolkl*?
- **Délka:** 11 řádků, 52 slov

| # | hlas | nadpis | záběr |
|---|---|---|---|
| 1 | Kapr je po večeři. | Koho *spolkl*? | kapr se sune zasněženou krajinou pryč od obce, kamera jede za ním |
| 2 | Spolkl obec {{obet}}. | *{{obet}}* | {{obet}} zblízka, ostrý nájezd na ruiny a díru ve sněhu; štítek se jménem |
| 3 | Dostala {{hlasu}} hlasů. | *{{hlasu}}* hlasů | ruiny shora; číslo nabíhá, kolem bubliny komentářů |
| 4 | Kapr se plácá zpátky do moře. | Je *pryč* | pobřeží; kapr přejde pláž a zmizí pod ledem |
| 5 | Ve hře zůstává {{obci_ve_hre}} obcí. | Zbývá *{{obci_ve_hre}}* | ostrov shora, živé obce svítí; číslo |
| 6 | Dnes večer přijde poslední vánice. | Poslední *vánice* | stěna sněhu přes celý obzor; štítek „DNES 17:00“ |
| 7 | Přežijí ji jen čtyři obce. | Jen *4* přežijí | ostrov shora, čtyři nejsilnější obce svítí zlatě; číslo 4 |
| 8 | Nejsilnější hradby má teď {{top1}}. | Nejsilnější *hradby* | {{top1}}, nízký oblet hradby a věží zblízka |
| 9 | Na hraně je {{ohrozena_1}} a {{ohrozena_2}}. | Na *hraně* | dva střihy na obce těsně pod čtvrtým místem; štítky s počtem obyvatel |
| 10 | Napiš svou obec. Dnes naposledy. | Dnes *naposledy* | domek zblízka, zeď se prodlouží; komentář se píše po písmenech |
| 11 | Zítra už hradby nikdo nepostaví. | Poslední *šance* | stoupání nad obec, celá hradba v obraze; FOLLOW |

- **Výzva:** napiš do komentáře svou obec.
- **Popisek:** Kapr spolkl obec {{obet}}. Dnes večer přijde poslední vánice a přežijí jen čtyři obce. Napiš svou obec, dnes to jde naposledy. Uzávěrka je v 17:00. #postavsiricansko

## Díl 9: Poslední vánice a Ledový golem

- **Háček:** „Zbyly jen čtyři obce.“
- **Nadpis:** Poslední *čtyři*
- **Délka:** 10 řádků, 51 slov

| # | hlas | nadpis | záběr |
|---|---|---|---|
| 1 | Zbyly jen čtyři obce. | Poslední *čtyři* | ostrov celý bílý, svítí čtyři body; ostrý pád z výšky; číslo 4 |
| 2 | Poslední vánice smetla {{pocet_padlych}} obcí. | Dalších *{{pocet_padlych}}* pryč | rychlý přelet přes pole ruin; číslo |
| 3 | {{prezila_1}}. {{prezila_2}}. {{prezila_3}}. {{prezila_4}}. | Kdo *přežil* | čtyři ostré střihy, u každé obce průjezd podél hradby; štítek se jménem a opevněním |
| 4 | Do finále ale jdou jen tři. | Jen *tři* | ostrov shora, čtyři světla; číslo 3 |
| 5 | A led na pobřeží se zvedá. | Co to *je*? | pobřeží, kamera nízko; kry se zvedají a skládají do postavy |
| 6 | Ledový golem. | Ledový *golem* | podhled zepředu; golem se narovná a vykročí na kameru |
| 7 | Jde přes zamrzlý ostrov. Pomalu. | Jde k *vám* | široký boční záběr; golem kráčí mezi ruinami, pod kroky praská led |
| 8 | Jednu obec dnes večer rozdrtí. | Jednu *rozdrtí* | zevnitř obce vzhůru; golem se zastaví nad hradbou a zvedne pěst; obec bez jména |
| 9 | Napiš golem a obec která má zmizet. | Koho pošleš *pryč*? | ostrov shora; komentář se píše po písmenech „💬 golem - (obec)“, vedle čtyři jména na výběr |
| 10 | Rozhoduje celý ostrov. I ti co vypadli. | Hlasuje *každý* | nad ruinami po celém ostrově se rozsvěcují bubliny komentářů; FOLLOW |

- **Výzva:** napiš `golem - obec`.
- **Popisek:** Zbyly {{prezila_1}}, {{prezila_2}}, {{prezila_3}} a {{prezila_4}}. Do finále jdou jen tři. Napiš „golem - obec“ a rozhodni, kterou Ledový golem večer rozdrtí. Do 17:00. #postavsiricansko
- **Poznámka:** v řádku 9 jsou skutečná jména čtyř obcí na výběr, protože jiné už nejsou. Vzor komentáře zůstává bez jména.

## Díl 10: Finále

- **Háček:** „Tři obce. Jeden vítěz.“
- **Nadpis:** *Finále*
- **Délka:** 11 řádků, 52 slov

| # | hlas | nadpis | záběr |
|---|---|---|---|
| 1 | Tři obce. Jeden vítěz. | *Finále* | ostrov, tři světla v bílé krajině; číslo 3 se změní na 1 |
| 2 | Golem rozdrtil obec {{obet}}. | *{{obet}}* | {{obet}} zblízka, ruiny pod ledem; štítek se jménem |
| 3 | A odešel zpátky do moře. | Je *pryč* | pobřeží; golem kráčí přes pláž do vody a rozpadne se na kry |
| 4 | Ve finále stojí tři obce. | Poslední *tři* | ostrov shora, tři světla; číslo 3 |
| 5 | {{finalista_1}}. {{finalista_2}}. {{finalista_3}}. | Kdo *vyhraje*? | tři ostré střihy, u každé oblet hradby zblízka; štítek se jménem a počtem obyvatel |
| 6 | Žádná vánice. Žádná příšera. Jen vy. | Jen *vy* | ostrov shora, sníh leží a nepadá, nad mořem vychází slunce |
| 7 | Dnes rozhoduje celý ostrov. | Rozhoduješ *ty* | nad ruinami všech obcí se rozsvěcují bubliny komentářů |
| 8 | Hlasují i ti co vypadli. | Hlasuje *každý* | ruiny zblízka, nad jmenovkou se rozsvítí bublina |
| 9 | Vítěz bude Vánoční obec roku. | Vánoční obec *roku* | Vánoční strom uprostřed ostrova, pod ním zlatý štítek s otazníkem |
| 10 | Napiš do komentáře obec která má vyhrát. | Kdo má *vyhrát*? | ostrov shora; komentář se píše po písmenech, vedle tři jména finalistů |
| 11 | V pět je konec. | Do *17:00* | tři finalisté v děleném obraze; číslo 17:00; FOLLOW |

- **Výzva:** napiš do komentáře jméno finalisty, který má vyhrát.
- **Popisek:** Finále. {{finalista_1}}, {{finalista_2}}, nebo {{finalista_3}}? Napiš obec, která má vyhrát. Hlasuje celý ostrov do 17:00, vítěze oznámíme večer. #postavsiricansko

### Díl 10b: Vyhlášení (krátký dovětek večer, asi 8 s)

Finále se rozhoduje až hlasováním v den dílu 10, takže vítěz potřebuje vlastní krátké video nebo story. Pravidlo 9–11 řádků pro něj neplatí.

| # | hlas | nadpis | záběr |
|---|---|---|---|
| 1 | Ostrov má vítěze. | Máme *vítěze* | ostrov shora, kamera padá k jedné obci |
| 2 | {{vitez}}. | *{{vitez}}* | obec zblízka, oblet hradby, ohňostroj; štítek |
| 3 | Vánoční obec roku. | Vánoční obec *roku* | zlatý štítek pod Vánočním stromem |
| 4 | Díky všem {{pocet}} stavitelům. | Díky *všem* | ostrov z výšky se všemi domky a ruinami; číslo |

- **Popisek:** {{vitez}} je Vánoční obec roku. Díky všem, kdo stavěli, a hezké svátky. #postavsiricansko

---

## Co je potřeba rozhodnout

1. **Hlasy pro sněhuláka, kapra a golema kód nezná.** `tools/ig/komentare.js` rozpozná jen `bigfoot`. Komentář „sněhulák - Říčany“ dnes založí autorovi dům v Říčanech, nebo Říčanům přidá bod. Před dílem 5 se to musí doplnit.
2. **Příšera a opevnění.** V kódu se obec s odolností 2 a víc Bigfootovi ubrání a nevypadne nikdo. Scénáře počítají s tím, že příšera vezme obec vždy.
3. **Jeden účet = jeden hlas?** V kódu se počítá každý komentář s hlasem, tedy i spam. Scénáře to neříkají ani tak, ani tak.
4. **Plán v kódu** (`PLAN` v `web/kalamita.js`) neodpovídá téhle sérii: počty vypadlých, dny příšer a délka hry.
5. **Body jdou obci, kterou komentář jmenuje**, ne domovské obci autora. Kdo má dům v Říčanech, může psát „Mukařov“ a přidávat body Mukařovu. Nechat, nebo omezit na vlastní obec?
6. **„Klidně znovu“ v dílu 2.** Sedí na současný kód (opakovaný komentář = bod). Kdyby se spam nechtěl, větu nahradit „Jeden komentář stačí“ a doplňky navázat na něco jiného.
7. **Díl 8 „Dnes naposledy“.** Platí, jen když po poslední vánici už opevnění o ničem nerozhoduje (golem i finále jsou čisté hlasování).
8. **Finále:** jeden účet = jeden hlas, nebo každý komentář? Hlasují finalisté sami pro sebe? Kód na to zvláštní počítání nemá.
9. **Díl 10b:** reel, nebo stačí story.
10. **Obří kapr „jde“.** Scénář počítá s tím, že se kapr sune po souši. Jestli to 3D model unese, nebylo ověřeno.
