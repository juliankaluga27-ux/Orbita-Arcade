# Orbita Arcade 1.0 beta

18 lokalnych gier po polsku na iPada mini 1 z iOS 9.3.5. Graj w poziomie. Aplikacja używa własnej logiki ES5, Canvas oraz lokalnego UIWebView. Nie wymaga sieci. Nie zawiera kodu InkDeck. Gry są bez dźwięku.

Wybierz tylko jeden pakiet. Oba mają ten sam identyfikator pl.orbita.arcade.

- DEB dla jailbreaku rootful obsługującego aplikacje z podpisem ad hoc. Po skopiowaniu pliku do katalogu bieżącego w terminalu z prawami roota wykonaj `dpkg -i Orbita-1.0-beta-armv7.deb`. Jeżeli ikona się nie pojawi, odśwież SpringBoard. Odinstalowanie przez Cydię lub `dpkg -r pl.orbita.arcade`.
- IPA z lokalnym podpisem ad hoc SHA-1, bez profilu provisioning Apple. Wymaga zgodnego instalatora akceptującego takie pakiety albo ponownego podpisania. Nie jest przeznaczona do instalacji przez App Store.
- Wersję HTML można uruchomić bez instalacji w przeglądarce na komputerze. Na iPadzie podgląd pliku w aplikacji może nie uruchamiać skryptów.

Wybierz dział, grę, trudność i etap. Podpowiedź kosztuje jedną gwiazdkę, ale za ukończenie dostajesz minimum jedną. Rekordy czasu bez podpowiedzi są szacowane na podstawie kroków symulacji. Gra zapisuje najlepsze gwiazdki, rekordy i wybór etapu w localStorage, o ile system pozwala. Nie odtwarza niedokończonej rozgrywki po zamknięciu procesu. W platformówce przytrzymaj kierunek i skacz drugim palcem. W geście skrętu węża nie trzeba podnosić palca. W Warcabach pionki mogą bić do tyłu, damki są krótkie. W Trzech w rzędzie remis daje jedną gwiazdkę. W grach zręcznościowych etapy mogą różnić się tempem, celem lub ustawieniem początkowym.

## Budowanie

W czystym katalogu z rozpakowanym projektem uruchom python3 package.py (Linux, Python 3.9 lub nowszy i dpkg-deb). Program native.py składa mały program ARMv7 bez SDK. Wygenerowane zasoby i poziomy są dołączone. Opcjonalne skrypty levels.py oraz icon.js odtwarzają dane plansz i ikony. Skrypty JS do testowania i tworzenia ikon wymagają Node.js z @napi-rs/canvas. Uruchom node test.js oraz python3 verify.py po zbudowaniu. Testy obejmują symulację Canvas i kontrolę struktury pakietów. Instalacja, zachowanie UIKit i wydajność na prawdziwym urządzeniu pozostają niezweryfikowane.
