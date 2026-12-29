# Turbogała

Gra 3D w przeglądarce: auta z turbo grają w piłkę wielką gałą oczną w piaskowym koloseum. Boty, dzielony ekran i multiplayer online do 6 osób, bez instalacji i bez własnego serwera.

## Jak wrzucić na GitHub Pages

1. Utwórz publiczne repozytorium i wgraj do niego całą zawartość tego folderu (razem z `sounds/` i `.nojekyll`).
2. Wejdź w **Settings → Pages**, wybierz **Deploy from a branch**, gałąź `main`, folder `/ (root)` i zapisz.
3. Po chwili gra działa pod `https://TWOJ-LOGIN.github.io/NAZWA-REPO/`.

## Multiplayer

- **Stwórz nowy pokój**, potem **Kopiuj zaproszenie** i wyślij link znajomym. Można też podać sam kod.
- **Zagraj z kimkolwiek** wrzuca do wspólnego otwartego pokoju.
- Połączenie idzie wprost między graczami (WebRTC), a graczy kojarzy darmowy serwer PeerJS.
- Gdy router blokuje połączenie bezpośrednie, dane meczu przejmują publiczne serwery MQTT (HiveMQ, EMQX, Mosquitto). Idzie tam ksywka i stan gry, a przy numerze pokoju widać wtedy „przez serwer”. Własne serwery: `window.TURBO_MQTT=['wss://adres']`.
- Własny serwer PeerJS: dodaj w `index.html` przed `game.js` skrypt `window.TURBO_PEER={host:'adres',port:443,path:'/',secure:true}`.

## Uruchomienie u siebie

Otwarcie pliku dwuklikiem nie zadziała (przeglądarka blokuje moduły). W folderze gry uruchom `python3 -m http.server` i wejdź na `http://localhost:8000`.

## Pliki

| Plik | Co robi |
|---|---|
| `game.js` | mecz, sterowanie, kamera, powtórki, HUD, synchronizacja |
| `sim.js` | fizyka i boty |
| `gfx.js` | stadion, auta, efekty |
| `auto.js`, `wrak.js` | supersamochód, ogień, zniszczenia |
| `fauna.js` | kurczak i orły |
| `ruina.js` | pęknięcia murów i szyby, rzeczy do rozbicia |
| `tex.js`, `miasto.js` | tekstury kamienia, domy i drzewa |
| `beasts.js`, `models/` | kibice i inne rzeźbione modele |
| `net.js` | połączenie między graczami |
| `audio.js`, `sounds/` | nagrane dźwięki (CC0, lista w `sounds/ZRODLA.md`) |

Biblioteki z CDN: three.js i PeerJS (obie MIT).
