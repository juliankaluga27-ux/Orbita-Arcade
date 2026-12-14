# Orbita Arcade 2.2 beta

29 lokalnych gier po polsku na iPada mini 1 z iOS 9.3.5. Graj w pionie lub w poziomie. Obrót w trakcie rozgrywki włącza pauzę. Aplikacja używa własnej logiki ES5, Canvas oraz lokalnego UIWebView. Gry lokalne działają bez sieci. Szachy online wymagają połączenia z API InkDeck. Nie zawiera kodu InkDeck. Gry są bez dźwięku.

Wybierz tylko jeden pakiet. Oba mają ten sam identyfikator pl.orbita.arcade.

- DEB dla jailbreaku rootful obsługującego aplikacje z podpisem ad hoc. Po skopiowaniu pliku do katalogu bieżącego w terminalu z prawami roota wykonaj `dpkg -i Orbita-2.2-beta-armv7.deb`. Jeżeli ikona się nie pojawi, odśwież SpringBoard. Odinstalowanie przez Cydię lub `dpkg -r pl.orbita.arcade`.
- IPA z lokalnym podpisem ad hoc SHA-1, bez profilu provisioning Apple. Wymaga zgodnego instalatora akceptującego takie pakiety albo ponownego podpisania. Nie jest przeznaczona do instalacji przez App Store.
- Wersję HTML można uruchomić bez instalacji w przeglądarce na komputerze. Na iPadzie podgląd pliku w aplikacji może nie uruchamiać skryptów.

Przewijaj listę pionowo albo użyj filtrów na górze. Wybierz grę i trudność. W grach z wyborem trybu możesz też przełączyć się na etapy. Podpowiedź kosztuje jedną gwiazdkę, ale za ukończenie dostajesz minimum jedną. Rekordy czasu bez podpowiedzi są szacowane na podstawie kroków symulacji. Gra zapisuje najlepsze gwiazdki, rekordy i wybór etapu w localStorage, o ile system pozwala. Nie odtwarza niedokończonej rozgrywki po zamknięciu procesu. W platformówce przytrzymaj kierunek i skacz drugim palcem. W geście skrętu węża nie trzeba podnosić palca. W Warcabach pionki mogą bić do tyłu, damki są krótkie. W kółku i krzyżyku remis daje jedną gwiazdkę. W grach zręcznościowych etapy mogą różnić się tempem, celem lub ustawieniem początkowym.

## Zmiany w 2.2

- Proca ma dziesięć kolejnych plansz. Każda ma przygotowaną konstrukcję i własny zapas pięciu lub sześciu jajek. Ukończenie planszy odblokowuje następną.
- W Bouncy Ball kierunek i skok działają równocześnie. Przytrzymaj kierunek i dotknij przycisku skoku drugim palcem. Na trasie są przepaście, kolce i ruchome platformy.
- Unblock ma drewnianą planszę z czerwonym klockiem i nowe układy. Poziom normalny wymaga 7–9 ruchów, trudny 12–21 ruchów przy najkrótszym rozwiązaniu.
- Nonogram ma rozmiary 6 × 6, 8 × 8 i 11 × 11. Sudoku dodatkowo oferuje tryb Bardzo prosty z podświetleniem sąsiadujących pól.
- Zmienione plansze zapisują wyniki osobno od wersji 2.1.

## Szachy online InkDeck

W Orbicie wybierz Szachy, a potem Online InkDeck. Utwórz pokój i podaj kod drugiej osobie albo użyj kodu z InkDecka. Nowy pokój utworzony w Orbicie gra bez zegara. Gdy dołączysz do pokoju z zegarem, wyświetli się czas obu stron. Wznowienie korzysta z zapisanego kodu i tokenu gracza. Opuść pokój kończy trwającą partię poddaniem.

Protokół pochodzi z publicznego repozytorium juliankaluga27-ux/InkDeck. Aplikacja używa adresu https://multiplicatingkid.pl/multiplayerinkdeck/api.php. Test klienta odtwarza odpowiedzi serwera w obu rolach. Połączenie na fizycznym iPadzie z iOS 9.3.5 wymaga sprawdzenia.

## Zmiany w 2.1

- W Galaxy Shooter, Flappy, obu grach Snake, biegu oraz spadających klockach domyślnie grasz na rekord. Po zakończeniu rundy wynik zapisuje się osobno dla każdej trudności.
- Galaxy Shooter ma bossa co pięć fal w trybie na rekord. W trybie etapów każda plansza ma trzy fale, z bossem na końcu. Po zniszczeniu sześciu statków bez utraty życia statek strzela podwójnie.
- Pong, Warcaby, Kółko i krzyżyk, Szachy, 2048, Chińczyk i Piłka na kartce rozpoczynają się od pojedynczej partii. Gra w życie pozwala na symulację bez limitu pokoleń. Można wrócić do etapów.
- Unblock, Nonogram, Sudoku i Galaxy Shooter mają osobne zapisy gwiazdek i czasów w wersji 2.1. Poprzednie wyniki tych gier nie są przypisywane do nowych plansz.
- Podniesiono trudność części gier. W Unblock najkrótsze rozwiązania na poziomie trudnym mają 10–21 ruchów.

## Zasady i warianty

- Szachy oferują trzy siły bota, grę na jednym iPadzie, roszadę, bicie w przelocie i wybór figury przy promocji. Pierwszy etap zaczyna się od pozycji startowej. Pozostałe rozpoczynają się po pierwszej parze ruchów. Wybór gry dla dwóch osób jest dostępny przed pierwszym własnym ruchem.
- W 2048 celem jest odpowiednio 128, 512 lub 2048. W grze Pięć liter wybiera się PL albo EN. Program ocenia układ liter, bez sprawdzania słownika wpisanych prób.
- W Chińczyku masz czerwone pionki. Brak ruchu przekazuje kolejkę. W Piłce na kartce atakujesz bramkę u góry. W Mahjong Connect plansza pokazuje pary liter.
- W grze z procą odciągnij kulę i puść. Stuknięcie podczas lotu włącza przyspieszenie, podział albo falę uderzeniową zależnie od typu kuli. Roboty można trafić bezpośrednio lub zrzucić z wieży.
- Arena węży i Paper są lokalnymi wariantami z przeciwnikami sterowanymi przez komputer. Pakiet nie oferuje rozgrywki sieciowej.

## Pliki projektu

- play.js zawiera obsługę rund, wyniki, podstawowe funkcje rysowania i gry z pierwszego wydania.
- interface.js odpowiada za przewijaną listę, orientację, kontrolki i odwzorowanie dotyku.
- chess.js zawiera silnik szachowy, logic.js gry logiczne i planszowe, a arcade.js grę z procą, bieg, strzelankę i klocki.
- boot.js ładuje atlasy icons.png i worlds.png. Ilustracje wygenerowano dla Orbity. Lista gier z README InkDecka służyła do ustalenia zakresu.
- Projekt nie zawiera deklaracji licencji open source. Decyzja o licencji i publikacji pozostaje po stronie użytkownika.

## Budowanie

W czystym katalogu z rozpakowanym projektem uruchom python3 package.py (Linux, Python 3.9 lub nowszy i dpkg-deb). Program native.py składa mały program ARMv7 bez SDK. Wygenerowane zasoby i poziomy są dołączone. Opcjonalne skrypty levels.py oraz icon.js odtwarzają dane plansz i ikony. Skrypty JS do testowania i tworzenia ikon wymagają Node.js z @napi-rs/canvas. Uruchom node test.js oraz python3 verify.py po zbudowaniu. Testy obejmują symulację Canvas i kontrolę struktury pakietów. Instalacja, zachowanie UIKit i wydajność na prawdziwym urządzeniu pozostają niezweryfikowane.
