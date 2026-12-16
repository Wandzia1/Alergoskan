# AlergoSkan

Mobilna aplikacja (iOS/Android) wspomagająca osoby z alergiami pokarmowymi. Użytkownik zaznacza w profilu alergeny, których unika, skanuje kod kreskowy produktu, a aplikacja porównuje skład pobrany z otwartej bazy [Open Food Facts](https://world.openfoodfacts.org) z profilem i wyświetla jeden z czterech statusów: **zawiera**, **może zawierać**, **brak alergenów**, **brak danych**.

Projekt zrealizowany w ramach pracy inżynierskiej: Wanesa Dziurman, Akademia Techniczno-Artystyczna Nauk Stosowanych, filia we Wrocławiu (WAB), kierunek Informatyka, specjalność Inżynieria oprogramowania, rok akademicki 2026/2027.

## Funkcje

- ciemny motyw „Odważny kontrast” (Space Grotesk, limonkowy akcent), ikona aplikacji i ekran startowy,
- ekran powitalny w 3 krokach (opis, wybór alergenów, prywatność i zgoda na aparat),
- ikony 14 alergenów, animowana linia skanera, płynne pojawianie się wyniku, wibracja dopasowana do wyniku,

- profil 14 alergenów zgodny z załącznikiem II rozporządzenia (UE) nr 1169/2011,
- skanowanie kodów EAN-13, EAN-8, UPC-A i UPC-E aparatem telefonu oraz ręczne wpisanie kodu z walidacją cyfry kontrolnej GS1,
- analiza produktu: deklarowane alergeny, analiza tekstu składu, ostrzeżenia „może zawierać”,
- historia ostatnich 50 skanów,
- dane przechowywane wyłącznie na urządzeniu; do API wysyłany jest tylko kod kreskowy.

## Technologie

React Native 0.88, Expo SDK 58, Expo Router, TypeScript, expo-camera, AsyncStorage. Testy: Jest + React Native Testing Library, Playwright (E2E).

## Uruchomienie na iPhonie

```bash
npm install
npx expo start
```

Zeskanuj kod QR aparatem iPhone'a. Wymagana jest aplikacja **Expo Go** z App Store, a telefon i komputer muszą być w tej samej sieci.

## Testy

```bash
npm test                 # testy jednostkowe i integracyjne (Jest)
npm run test:coverage    # z raportem pokrycia kodu
npm run build:web        # budowa wersji web potrzebnej do testów E2E
npx playwright test      # testy end-to-end (Playwright, emulacja iPhone 13)
npm run typecheck        # kontrola typów TypeScript
```

## Struktura

```
src/
  app/          ekrany (Expo Router): (tabs)/index, history, profile; product/[code]
  components/   komponenty interfejsu
  domain/       logika domenowa: alergeny, walidacja kodów, analiza produktu
  api/          klient API Open Food Facts
  storage/      repozytorium danych lokalnych
  state/        kontekst aplikacji (React Context)
  hooks/        hook useProduct
  theme/        kolory, obliczenia kontrastu WCAG
__tests__/      testy Jest
e2e/            testy Playwright i dane testowe
```

Dane produktów: © współtwórcy Open Food Facts, licencja ODbL.
