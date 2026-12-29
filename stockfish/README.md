# Stockfish w Orbicie

Katalog zawiera niezmienione pliki z pakietu npm `stockfish` 19.0.2 (Stockfish.js 19, wersja lite jednowątkowa).

- Autorzy: T. Romstad, M. Costalba, J. Kiiski, G. Linscott i inni twórcy Stockfisha. Stockfish.js: Nathan Rugg i Chess.com, LLC. Sieć: Chris Bao (sscg13).
- Licencja: GNU GPL w wersji 3, pełny tekst w pliku `Copying.txt`.
- Kod źródłowy tej wersji: https://github.com/nmrugg/stockfish.js/tree/v19.0.2 oraz https://github.com/official-stockfish/Stockfish

`package.py` składa z obu plików `data.js`, żeby aplikacja mogła wczytać silnik bez serwera. Orbita rozmawia z nim tekstowym protokołem UCI (`stockfish.js` w katalogu głównym).
