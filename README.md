# Orbita Arcade 3.3.1 beta

Polski zestaw 29 gier na głównym ekranie. Po siedmiu stuknięciach w tytuł Orbita Arcade pojawia się Hacket z trzema dodatkowymi grami i dwoma odcinkami animacji o lisku Runo. Każdy odcinek trwa dwie minuty i ma napisy. Pomoc w menu uruchamia czterostronicowe oprowadzanie.

## Wybór wersji

- Legacy ARMv7 DEB jest przeznaczony dla iPada mini 1 z iOS 9.3.5 i jailbreakiem typu rootful. Zaktualizuj aplikację tym samym pakietem Cydii, aby zachować ustawienia i wyniki.
- Legacy ARMv7 IPA ma podpis ad hoc. Użyj instalatora obsługującego ten podpis na urządzeniu z jailbreakiem.
- Modern ARM64 IPA używa WKWebView. Obsługuje iPhone’a i iPada z iOS lub iPadOS 15 lub nowszym. Wymaga podpisania przed instalacją. Ta paczka ma ten sam identyfikator aplikacji co wydanie Legacy.
- HTML zawiera gry offline w jednym pliku. Zawartość można uruchomić w przeglądarce umożliwiającej wykonywanie JavaScript z plików lokalnych.

## Zmiany w 3.3

- Szachy, warcaby i kółko i krzyżyk obsługują pokoje InkDeck. Z menu gry wybierz Online InkDeck. Utwórz pokój lub dołącz ośmioznakowym kodem. Pokój każdej gry jest zapisywany osobno. Na serwerze warcaby używają reguł polskich.
- Szachy używają kontrastowych, oprawionych figur w obu kolorach.
- Kod wpisuje się po czterech szybkich dotknięciach tytułu Hacket. Ułatwienia są dostępne w trybie lokalnym. Potrójne szybkie dotknięcie Podpowiedź w grze oraz ponowne otwarcie aplikacji wyłączają sesyjne ułatwienia.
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

Uruchom python3 package.py w rozpakowanym katalogu na Linuksie z Pythonem 3.9 lub nowszym oraz dpkg-deb i Pillow. Native.py składa plik wykonywalny ARMv7. Wersja ARM64 korzysta z dołączonego programu uruchamiającego WKWebView, którego kod C jest w modern.c. Uruchom python3 verify.py, aby sprawdzić strukturę paczek i identyczność zasobów. Automatyczny test interfejsu w test.js wymaga Playwright i dostępnego Chromium. Instalacja i wydajność na prawdziwym urządzeniu wymagają osobnego sprawdzenia.
