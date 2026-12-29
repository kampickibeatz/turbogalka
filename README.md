# Turbogała

Gra 3D w przeglądarce: auta z turbo grają w piłkę wielką gałą oczną na stadionie nad chmurami. Boty, dzielony ekran i multiplayer online do 6 osób, bez instalacji i bez własnego serwera.

## Jak wrzucić na GitHub Pages

1. Utwórz publiczne repozytorium i wgraj do niego całą zawartość tego folderu (razem z `sounds/` i `.nojekyll`).
2. Wejdź w **Settings → Pages**, wybierz **Deploy from a branch**, gałąź `main`, folder `/ (root)` i zapisz.
3. Po chwili gra działa pod `https://TWOJ-LOGIN.github.io/NAZWA-REPO/`.

## Multiplayer

- **Stwórz nowy pokój**, potem **Kopiuj zaproszenie** i wyślij link znajomym. Można też podać sam kod.
- **Zagraj z kimkolwiek** wrzuca do wspólnego otwartego pokoju.
- Połączenie idzie wprost między graczami (WebRTC). Darmowy serwer PeerJS służy do kojarzenia graczy, a jego przekaźnik pomaga tylko wtedy, gdy połączenie bezpośrednie się nie uda.
- Własny serwer PeerJS: dodaj w `index.html` przed `game.js` skrypt `window.TURBO_PEER={host:'adres',port:443,path:'/',secure:true}`.

## Uruchomienie u siebie

Otwarcie pliku dwuklikiem nie zadziała (przeglądarka blokuje moduły). W folderze gry uruchom `python3 -m http.server` i wejdź na `http://localhost:8000`.

## Pliki

| Plik | Co robi |
|---|---|
| `game.js` | mecz, sterowanie, kamera, powtórki, HUD, synchronizacja |
| `sim.js` | fizyka i boty |
| `gfx.js` | stadion, auta, efekty |
| `net.js` | połączenie między graczami |
| `audio.js`, `sounds/` | nagrane dźwięki (CC0, lista w `sounds/ZRODLA.md`) |

Biblioteki z CDN: three.js i PeerJS (obie MIT).
