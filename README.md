# Orbita Arcade 5.3 beta

Zestaw 97 gier na głównym ekranie, po polsku i angielsku (94 w wersji Legacy). Po siedmiu stuknięciach w tytuł Orbita Arcade pojawia się Hacket z trzema dodatkowymi grami i dwoma odcinkami animacji o lisku Runo. Każdy odcinek trwa dwie minuty i ma napisy. Oprowadzanie w Ustawieniach uruchamia pięciostronicowe oprowadzanie.

## Wybór wersji

| Urządzenie | Plik | Skąd pobrać |
| --- | --- | --- |
| iPad z iOS 9–10 i jailbreakiem rootful, np. iPad mini 1 | Legacy-ARMv7.deb | Cydia: `https://juliankaluga27-ux.github.io/cydia-repo/rootful/` |
| iOS 11 lub nowszy, jailbreak rootful (unc0ver, checkra1n, Taurine, palera1n -f) | Modern-rootful.deb | Cydia, Sileo lub Zebra: ten sam adres |
| iOS 15 lub nowszy, jailbreak rootless (Dopamine, palera1n) | Modern-rootless.deb | Sileo lub Zebra: `https://juliankaluga27-ux.github.io/cydia-repo/rootless/` |
| iOS 11 lub nowszy bez jailbreaku | Modern-ARM64-unsigned.ipa | Feather, KSign, ESign, AltStore, SideStore: `https://juliankaluga27-ux.github.io/iosign-repo/modern.json` |
| Urządzenie z TrollStore 2 | TrollStore.tipa | [Wydania na GitHubie](https://github.com/juliankaluga27-ux/Orbita-Arcade/releases) |

- Pakiety DEB i plik TIPA mają podpis ad hoc. Modern IPA jest niepodpisany, więc podpisuje go aplikacja, przez którą instalujesz.
- Wszystkie wersje mają identyfikator aplikacji `pl.orbita.arcade`. Pakiet ARM64 nazywa się `pl.orbita.arcade.modern` i zastępuje pakiet Legacy.
- HTML zawiera gry offline w jednym pliku. Zawartość można uruchomić w przeglądarce umożliwiającej wykonywanie JavaScript z plików lokalnych.

## Wymagania gier 3D

Rajd Orbity 3D, Kosmiczny pilot 3D i Labirynt strażnika 3D działają od iPhone'a 5s, iPada Air, iPada mini 2 i iPoda touch 6. generacji. Na starszych z tych urządzeń tryb oszczędny sam zmniejsza dokładność obrazu. Pakiety Legacy nie zawierają gier 3D. Jeśli urządzenie jest za słabe albo nie ma grafiki WebGL, karta gry jest szara i ma kłódkę. Blokadę zdejmuje kod `;try&it@on`.

Gry i przyciski, które używają internetu, mają mały znaczek kuli ziemskiej. Cała reszta działa offline.

## Sekretne kody

Stuknij siedem razy w tytuł Orbita Arcade, a potem cztery razy szybko w tytuł Hacket. Otworzy się pole na kod.

| Kod | Co robi |
| --- | --- |
| `;etap&mul` | Przywraca etapy w grze MultiplicatingKid. |
| `;silnik&ust` | Włącza ustawienia silników szachów i warcabów: wybór silnika, czas, głębokość, styl, pasek przewagi i analizę partii online. Wpisany drugi raz wyłącza je i przywraca zwykłe wartości. |
| `;try&it@on` | Otwiera menu, w którym włączasz i wyłączasz gry 3D zablokowane na słabym urządzeniu. Mogą się tam zacinać albo zamknąć aplikację. |

## Gra online

Wybierz grę, stuknij Online i utwórz pokój albo dołącz sześcioznakowym kodem. Wystarczy pseudonim, konto nie jest potrzebne. Gdy wszyscy stukną Gotowe, gospodarz zaczyna. Po grze można od razu zagrać rewanż. Jeśli zamkniesz aplikację, wróć do pokoju z listy Twoje pokoje.

| Rodzaj | Gry |
| --- | --- |
| Na zmianę, 2 osoby | Szachy, Warcaby, Kółko i krzyżyk, Cztery w rzędzie, Piłka na kartce, Bitwa morska, Czarne i białe, Kropki i kwadraty, Domino, Bilard, Talia bohatera (pojedynek) |
| Na zmianę, 2–4 osoby | Chińczyk, Królestwa |
| Na żywo, 2 osoby | Pong, Cymbergaj |
| Na żywo, więcej osób | Arena czołgów (2–4), Rysuj i zgaduj (3–8), Statek w kosmosie (2–4), Kroniki Orbity (wspólna wyprawa, 2–3), Kosmiczny pilot 3D (wspólna walka z piratami, 2–4) |
| Wyścigi, kto pierwszy | Rajd Orbity 3D (2–6), Labirynt strażnika 3D, Wyspa skarbów, Miasto Orbity, Kolejowe imperium, Fabryka (2–4) |

## Konto i synchronizacja

W Ustawieniach, w części Konto i synchronizacja, możesz zalogować się kontem z multiplicatingkid.pl albo je założyć. Konto nie jest wymagane.

- W pokojach online grasz wtedy pod nickiem z konta.
- Gwiazdki, rekordy, czasy, osiągnięcia i światy dużych gier są łączone między urządzeniami. Z wyników zostaje zawsze lepszy.
- Gdy ten sam świat zmienił się na dwóch urządzeniach, aplikacja pyta, który zostawić.
- Ustawienia i rozpoczęte krótkie partie zostają na urządzeniu.

Synchronizacja potrzebuje na serwerze adresu `/me/saves/orbita`. Dopóki go nie ma, aplikacja pokazuje to w Koncie i zachowuje postępy na urządzeniu. Po jego dodaniu działa bez aktualizacji aplikacji.

## Zmiany w 5.3

- Gra online w czterech ostatnich dużych grach: Królestwa (2–4 osoby, pokój i umowy za zgodą obu stron), Talia bohatera (pojedynek na karty z dobieraniem talii), Kroniki Orbity (wspólna wyprawa przez pięć jaskiń) i Kosmiczny pilot 3D (osiem fal piratów).
- Logowanie kontem multiplicatingkid.pl i synchronizacja postępów między urządzeniami.
- Gry 3D bez kłódki od iPhone'a 5s, iPada Air i iPada mini 2.
- Poprawione wyniki gier dla trzech i więcej osób, gdy ktoś wyjdzie przed końcem.

## Zmiany w 5.2

- Gra online w 21 grach przez nowy, szybki serwer. Ruch drugiej osoby widać zwykle od razu. Pełna lista jest w części Gra online.
- Wspólne pokoje z kodem: gotowość, start, rewanż, propozycja remisu, powrót do trwającej gry, usuwanie, zgłaszanie i blokowanie graczy.
- Szachy online z zegarem na serwerze i czasem dodawanym. Druga osoba widzi planszę od swojej strony, także w warcabach.
- W wyścigach widać pozostałych graczy. Miasto, Kolej i Fabryka online startują na nowej mapie i nie zmieniają Twoich zapisów.
- Rozpoczęte partie na starym serwerze InkDeck można dokończyć, a ośmioznakowe kody nadal działają.

## Zmiany w 5.1

- Trzy nowe gry bez internetu: Arena czołgów (sześć map, do trzech botów, odbijane pociski i bonusy), Rysuj i zgaduj (40 rysunków z botami albo we dwoje na jednym urządzeniu) i Statek w kosmosie (polecenia załogi, przyciski i suwaki).
- Więcej zawartości w dużych grach: dwa tory i nowe auta w Rajdzie, nowa planeta w Pilocie, zadania łowieckie w Kronikach, karty, artefakty i wrogowie w Talii, budynki w Mieście, pociąg magnetyczny w Kolei, Tarczownik i Katapulta w Królestwach, bateria i dron w Fabryce.
- Osiągnięcia i statystyki w trzynastu dużych grach oraz krótkie samouczki przy pierwszej grze.
- Na iPhonie trzymanym pionowo duże gry zajmują cały ekran i mają większe przyciski i napisy.
- Nowe menu: dział Nowe gry na górze, działy przesuwane w bok, większe karty i płynne przejścia między ekranami.
- Proste gry online szybciej pokazują ruch rywala: w trakcie jego kolejki stan odświeża się co około pół sekundy.

## Zmiany w 5.0

- Siedem dużych gier na wszystkie urządzenia, także Legacy, z własnym zapisem postępu: Kroniki Orbity (RPG z fabułą, drużyną i walkami turowymi), Talia bohatera (budowanie talii, trzy postacie i trzy akty), Wyspa skarbów (40 etapów, cztery krainy, bossowie i nowe umiejętności), Miasto Orbity (budowa miasta), Kolejowe imperium (tory, pociągi i towary), Królestwa (strategia turowa z botami albo we dwoje) i Fabryka (taśmy, maszyny i zamówienia).
- Trzy gry 3D dla szybszych urządzeń w wersji Modern: Rajd Orbity 3D (sześć torów, także nocą i w deszczu, oraz ulepszanie aut), Kosmiczny pilot 3D (handel, zlecenia i walka z piratami) i Labirynt strażnika 3D (30 losowych labiryntów z kluczami i robotami).
- Szary znaczek z kłódką na grach za ciężkich dla urządzenia i ukryte menu, które je odblokowuje.
- Znaczek kuli ziemskiej przy grach i przyciskach, które używają internetu.
- Strzałki z najlepszym ruchem działają też w partiach online, tylko na ekranie osoby, która je włączyła.
- Opisy i historia zmian w źródłach dla Cydii, Sileo, Zebry, Feathera i podobnych aplikacji.

## Zmiany w 4.9

- Zegar w szachach we dwoje i online: od 1 do 60 minut na gracza, z czasem dodawanym po ruchu od 1 do 60 sekund.
- Strzałki z najlepszym ruchem w szachach i warcabach w każdej partii na jednym urządzeniu (kod w Hackecie włącza je i wyłącza).
- Analiza partii we dwoje także z pauzy. Analiza zakończonych partii online po włączeniu w ustawieniach silników.
- Warcaby online pokazują obowiązujące zasady.

## Zmiany w 4.8

- Krzyżówka: pytania po polsku i angielsku, 30 etapów i losowe krzyżówki bez końca. Układ powstaje na urządzeniu, a pytania są w `clues.js`.
- Wykreślanka z hasłem: litery, które zostaną po skreśleniu słów, układają się w ukryte hasło. Każde słowo z listy występuje na planszy dokładnie raz.
- Obie gry zapisują partię w toku i trafiają do Gry dnia.

## Zmiany w 4.7

- Trzynaście nowych gier bez internetu: Pasjans, Pająk, Szukanie słów, Wisielec, Strzelanie bąbelkami, Owocowa wieża, Mini golf, Bilard, Klejnoty, Parking, Kropki i kwadraty, Domino oraz Zagadki szachowe. Bilard, Kropki i kwadraty oraz Domino mają bota z poziomem Mistrz i tryb 2 osoby.
- Szachy: zagadki zamiast etapów. Cztery tematy (mat w 1, 2 i 3 ruchach, zdobycie przewagi) po 30 zagadek i tryb Na rekord. Pozycje tworzy `puzzle-generator.js` ze Stockfishem i każda ma jedno rozwiązanie.
- Rozdania Pasjansa oraz Pająka na 1 i 2 kolory zostały rozegrane do końca przez `solitaire-deals.js`, więc każde da się ułożyć. Rozdania na 4 kolory nie są sprawdzane.
- Zapis gry w toku: po wyjściu z aplikacji przycisk Wróć do gry otwiera tę samą partię w pasjansach, szachach, warcabach, sudoku i grach logicznych. Zapis zostaje na urządzeniu.
- Gwiazdka na karcie przypina grę na górze listy. Gra dnia daje codziennie jedną planszę, taką samą dla wszystkich, i liczy dni z rzędu.
- Wibracje przy trafieniu, wygranej i przegranej na iPhonie w wersji Modern. Można je wyłączyć w Ustawieniach.
- Szybszy start: menu rysuje się z małym zestawem ikon, a tryby online i duże obrazki wczytują się po nim.

## Zmiany w 4.6

- Wersja angielska. Na urządzeniu z innym językiem niż polski Orbita pyta o język przy pierwszym uruchomieniu. Zmienisz go w Ustawieniach. Teksty są w `english.js`.
- Nowe Ustawienia: język, dźwięk, tryb oszczędny, oprowadzanie i sprawdzanie wersji. Numer wersji jest też pod tytułem w menu.
- Gdy pojawi się nowa wersja, aplikacja pokazuje jeden raz okno z numerem Twojej i najnowszej wersji. Pyta najwyżej co sześć godzin adres `multiplicatingkid.pl/api/v1/app/version`, a gdy go nie ma, publiczną listę `iosign-repo`. Nie wysyła żadnych danych o graczu.
- Szachy: na iOS 11–16.3 gra Stockfish 10, na iOS 16.4 i nowszym Stockfish 19. Pakiety ARMv7 mają tylko silnik Orbity.
- Warcaby: szybszy i mocniejszy silnik. Na zasadach polskich 8×8 zna wynik każdej pozycji do czterech pionków. Bazę tworzy `draughts-endgames.cpp`.
- Po partii szachów i warcabów przycisk Analiza partii pokazuje ruch po ruchu ocenę, błędy i lepsze zagrania.
- Ukryte ustawienia silników: wybór silnika, czas na ruch, głębokość, styl, pasek przewagi i najlepszy ruch.
- Tryb oszczędny ogranicza efekty i skraca liczenie botów. Włącza się sam na wolnych urządzeniach. Menu rysuje karty gier raz, a gry planszowe rzadziej budzą procesor.

## Zmiany w 4.5

- MultiplicatingKid ma logo z multiplicatingkid.pl i własny pasek na górze listy gier. Ma tryby Na rekord i Online, bez etapów.
- Ukryte kody przy pierwszym użyciu wyjaśniają w oknie z przyciskiem OK, co włączyły.

## Zmiany w 4.4

- MultiplicatingKid Online ma klasy: dołączanie kodem, zakładanie własnej, tabelę klasy, a dla nauczyciela listę uczniów z ostatnimi wynikami.
- Rekordy i serie dni są dostępne po zalogowaniu, tak jak wymaga tego serwer.

## Zmiany w 4.3

- MultiplicatingKid ma tryb Online przez API v1 z multiplicatingkid.pl: logowanie i zakładanie konta, grę solo liczoną przez serwer, pokoje z kodem, grę z losowymi osobami, rekordy, serie dni oraz ustawienia konta z jego usunięciem.
- Aplikacja wysyła tylko odpowiedzi, nigdy gotowy wynik. Po zerwaniu sieci ponawia tę samą odpowiedź.
- Gra na rekord bez internetu i bez podpowiedzi czeka na urządzeniu i trafia na konto po połączeniu.
- Na urządzeniu zapisuje się klucz logowania, nigdy hasło. Bez działającego API tryb Online pokazuje komunikat, a reszta gry działa normalnie.

## Zmiany w 4.2

- MultiplicatingKid: gra z multiplicatingkid.pl z tymi samymi zasadami (trzy życia, pięć odpowiedzi na poziom, ten sam limit czasu i zakres liczb). Działa bez internetu, na rekord albo w 10 etapach. Po grze pokazuje błędy z poprawnymi odpowiedziami. Konta i pokoje wymagają osobnego API.
- Dwanaście gier logicznych po 30 etapów: Sumy w ramkach, Większe i mniejsze, Słońca i księżyce, Waga i kształty, Kolorowe ścieżki, Mosty na wyspach, Jedną kreską, Lodowy labirynt, Tajny szyfr, Wieża z krążków, Namioty i drzewa oraz Latarnie.
- Plansze gier z jednym rozwiązaniem tworzy `logic-generator.js`. Polecenie `node logic-generator.js --check` sprawdza je ponownie.

## Zmiany w 4.1

- Szachy: na urządzeniach z iOS 16.4 i nowszym na poziomach Trudny i Mistrz gra Stockfish 19 w lekkiej wersji. Trudny jest ograniczony do około 2200 Elo, a Mistrz gra pełną siłą. Własne Elo sięga 3150. Gdy Stockfish jest niedostępny, gra silnik Orbity.
- Stockfish jest dołączony bez zmian na licencji GNU GPL 3. Tekst licencji, autorzy i adres kodu źródłowego są w katalogu `stockfish`. Pakiety ARMv7 go nie zawierają.
- Sudoku: tryb Losowa plansza na poziomach Bardzo prosty, Łatwy, Normalny i Trudny. Każda plansza ma jedno rozwiązanie. Dotychczasowe etapy i gwiazdki zostają.

## Zmiany w 4.0

- Dwanaście nowych gier: Kosmiczny górnik, Leśny łucznik, Podwodny nurek, Rytm świateł, Magazynier robot, Promień i lustra, Połącz rury, Obrazki z liczb, Bitwa morska, Czarne i białe, Obrona ogrodu i Cymbergaj. Grafika, etapy i melodie są własne.
- Bitwa morska, Czarne i białe oraz Cymbergaj mają grę z botem i tryb 2 osoby.
- Poziom Mistrz w Pongu, szachach, warcabach, Czterech w rzędzie, Piłce na kartce i trzech nowych grach z botem. W szachach i warcabach silnik liczy do około 5 sekund na ruch.
- Unblock ma 10 plansz na poziomie Mistrz. Najkrótsze rozwiązania mają od 36 do 41 ruchów.

## Zmiany w 3.9

- Pong: bot przewiduje odbicia od ścian, myli się przy szybkich piłkach i celuje z dala od paletki gracza. Doszły poziom Bardzo trudny, podkręcanie piłki ruchem paletki oraz bonusy: dłuższa paletka, tarcza i szybka piłka.
- Piłka na kartce: bot liczy kilka ruchów naprzód razem z odbiciami. Punkty dające dodatkowy ruch mają złotą obwódkę.
- Pong, Piłka na kartce i Chińczyk mają tryb 2 osoby na jednym urządzeniu.
- Mądrzejsi rywale w Czterech w rzędzie, kółku i krzyżyku, Chińczyku, Snake – arenie, Paper, Wężu liczb, Wodnej zjeżdżalni i na Torze Orbity.

## Zmiany w 3.8

- Przycisk II działa także w poziomie. Wcześniej w tym układzie nie otwierał pauzy, więc nie dało się wyjść z gry.
- Szachy i warcaby mają poziom Własne Elo od 400 do 2200. Skala jest przybliżona: stopnie ustalono partiami między poziomami bota, a nie z ludźmi. Najwyższe wartości zależą od szybkości urządzenia.
- Etap 6 w Zdradliwych komnatach ma dłuższe bezpieczne platformy i wystarczą w nim dwa skoki.

## Zmiany w 3.7

- Szachy i warcaby mają własny silnik (`engine.js`): przeszukiwanie alfa-beta z pogłębianiem, tablicą pozycji i dokańczaniem bić. Na poziomie Trudnym liczy do około 2 sekund na ruch.
- Silnik działa w tle, więc ekran się nie zacina. Na wolnym urządzeniu dostaje mniej czasu, a gdy praca w tle jest niedostępna, liczy najwyżej około 0,2 sekundy na ruch.
- Warcaby domyślnie używają zasad polskich na planszy 8×8: dama lata po całym skosie, pionek bije też do tyłu, a największe bicie jest obowiązkowe. Przycisk Zasady przełącza na planszę 10×10 albo proste zasady z damą chodzącą o jedno pole.
- Partia kończy się remisem po trzykrotnym powtórzeniu pozycji albo po 50 posunięciach samych dam bez bicia.

## Zmiany w 3.6

- Trzynaście gier dodanych w 3.5 ma jeden, normalny poziom. Gwiazdki i rekordy z poprzednich poziomów są przenoszone.
- Zdradliwe komnaty i Szalony łazik mają po 20 etapów (nowe: piły, sprężyny, zamienione sterowanie i Księżyc), a Podchwytliwe pytania 40.
- W pozostałych grach doszły bonusy, przeszkody i zmieniające się światy: tarcza, magnes, turbo, złote piętra, boje, olej, noc i śnieg na torze, bomby, złote jajka oraz zlecenia.

## Zmiany w 3.5

- Pasek szukania w menu. Działa bez polskich znaków i szuka też w opisach. Zakładka Ostatnie pokazuje ostatnio otwierane gry.
- Trzynaście nowych gier: Zdradliwe komnaty, Lot na linie, Trzy tory, Skoczna wieża, Drift nad chmurami, Szalony łazik, Wodna zjeżdżalnia, Tor Orbity, Blokowa mozaika, Podchwytliwe pytania, Wąż liczb, Czarna dziura i Ewolucja stworków. Grafika, postacie i poziomy są własne.
- Warcaby, kółko i krzyżyk oraz Cztery w rzędzie mają tryb 2 osoby na jednym urządzeniu, tak jak szachy. Szachy, warcaby oraz kółko i krzyżyk mają też tryb Online z dużym kodem pokoju do podania drugiej osobie.
- Krótkie dźwięki z wyłącznikiem w menu.

## Zmiany w 3.4

- Kolorowe fiolki: przelewanie kolorów, 30 etapów z podpowiedziami i cofaniem. Każdy kolor ma też własny znak.
- Cztery w rzędzie: partia z botem na trzech poziomach trudności albo 30 etapów.
- Pakiety dla jailbreaków rootful i rootless na ARM64 oraz plik dla TrollStore.
- Wersja Modern działa od iOS 11. Wcześniej wymagała iOS 15.

## Zmiany w 3.3

- Szachy, warcaby i kółko i krzyżyk obsługują pokoje InkDeck. Z menu gry wybierz Online InkDeck. Utwórz pokój lub dołącz ośmioznakowym kodem. Pokój każdej gry jest zapisywany osobno. Na serwerze warcaby używają reguł polskich.
- Szachy używają kontrastowych, oprawionych figur w obu kolorach.
- Kod wpisuje się po czterech szybkich dotknięciach tytułu Hacket. Ułatwienia są dostępne w trybie lokalnym. Od wersji 3.9 kod włącza też dyskretne podpowiedzi: małe kropki przy najlepszym ruchu. W pokojach Online ułatwienia nie działają. Potrójne szybkie dotknięcie Podpowiedź w grze oraz ponowne otwarcie aplikacji wyłączają sesyjne ułatwienia.
- Etapy i rekordy zapisane w wersji 3.2 zachowują te same identyfikatory. Aktualizuj istniejącą aplikację z zachowaniem jej identyfikatora oraz danych.

## Zmiany w 3.2

- W Unblock poprzednie plansze normalne trafiły na łatwy, a trudne na normalny. Każda nowa trudna wymaga cofnięcia czerwonego klocka przed wyjściem.
- W Procy są nowe konstrukcje, armaty strzelające do jajek, trzy zmienione moce i limit 3–4 jajek.
- W Arenie węży kierunek kontroluje joystick. Po puszczeniu joysticka wąż zachowuje ostatni kierunek.
- Wyniki nowego Unblock i kampanii Procy mają osobne klucze. Po aktualizacji kampanię Procy zaczyna się od pierwszego etapu.

## Zmiany w 3.1

- Wersja Modern jest uniwersalna na iPhone’a i iPada.
- Na wąskim ekranie w pionie gry są wyświetlane w jednej kolumnie. Plansze zachowują proporcje w obu orientacjach. Interfejs pozostawia miejsce na wycięcie ekranu i pasek gestów.

## Zmiany w 3.0

- Piętnastka zajęła miejsce Nonogramu. Wyniki tych gier mają osobne klucze.
- Każda gra ma osobny skrypt. Menu ładuje tylko własny kod i atlas ikon. Wybrana gra jest wczytywana na żądanie. Po powrocie do menu aplikacja zwalnia aktywną planszę i tło.
- Unblock przygotowuje tło i tekstury klocków przed grą. Podczas ruchu korzysta z gotowych obrazów i sprawdza dopuszczalny zasięg przy rozpoczęciu przeciągania.
- Szachy, warcaby i kółko i krzyżyk online przez InkDeck wymagają połączenia z serwerem.

## Budowanie

Uruchom python3 package.py w rozpakowanym katalogu na Linuksie z Pythonem 3.9 lub nowszym oraz dpkg-deb i Pillow. Native.py składa plik wykonywalny ARMv7. Wersja ARM64 korzysta z dołączonego programu uruchamiającego WKWebView, którego kod C jest w modern.c. Po zmianie tego pliku uruchom python3 build_modern.py (clang i ld.lld). Uruchom python3 verify.py, aby sprawdzić strukturę paczek, podpisy, start programu ARM64 i identyczność zasobów (wymaga unicorn). Automatyczny test interfejsu w test.js i boty przechodzące nowe gry w test_games.js oraz test silnika w test_engine.js i test wychodzenia z gier w test_exit.js oraz test botów w test_bots.js boty nowych gier w test_new.js i test Stockfisha w test_stockfish.js test gier logicznych w test_logic.js oraz test gry online na serwerze zastępczym w test_kid.js i boty dużych gier w test_big.js wymagają Playwright i dostępnego Chromium. Instalacja i wydajność na prawdziwym urządzeniu wymagają osobnego sprawdzenia.
