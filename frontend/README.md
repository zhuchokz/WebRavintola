# SushiMania – sushiravintolan tilaus- ja noutojärjestelmä

Verkkosovellus, jossa asiakas selaa sushiravintolan ruokalistan, näkee hinnat,
erityisruokavaliot ja allergeenit sekä kokoaa ostoskorin. Henkilökunta ylläpitää
ruokalistaa ja käsittelee tilauksia omilla hallintasivuillaan.

Kurssi **TX00EY24-3014 Web-projekti** · 4 hengen tiimi

## 1. Ryhmän jäsenet

| Nimi   | Vastuualue                                                                                                                  |
| ------ | --------------------------------------------------------------------------------------------------------------------------- |
| Illia  | Backendin ja tietokannan julkaisu Azureen (PaaS), frontendin julkaisu (Vercel) sekä kirjautumis- ja rekisteröitymistoiminto |
| Anna   | Wireframe, sivuston rakenne ja navigaatio, responsiiviset asettelut sekä sushimenun sisältö (nimet, kuvaukset, hinnat)      |
| Daniel | API-rajapinnat tietokantaan, SQL-kyselyt ja tietokantapäivitykset                                                           |
| Niklas | Tietokanta (sushi- ja käyttäjätiedot), tuotekuvat ja kategoriat, allergeenit ja dieetit sekä värit, typografia ja CSS       |

## 2. Sovelluksen idea ja kohderyhmä

SushiMania korvaa paperisen ruokalistan. Ruokalista, hinnat, dieettimerkinnät ja
allergeenit ovat yhdessä paikassa, ja ravintolan henkilökunta päivittää listan itse
ilman koodaajaa.

| Kohderyhmä    | Tarve                                                              |
| ------------- | ------------------------------------------------------------------ |
| Lounasasiakas | Näkee puhelimella nopeasti, mitä on tarjolla ja paljonko se maksaa |
| Noutoasiakas  | Näkee valikoiman ja hinnat ennen ravintolaan saapumista            |
| Henkilökunta  | Päivittää ruokalistan ja hinnat yhdeltä näytöltä                   |
| Ohikulkija    | Näkee sijainnin, aukioloajan ja päivän tarjouksen                  |

**Miksi sovellus on hyödyllinen:** asiakas löytää ruokavalioonsa sopivat annokset ilman
soittamista ja näkee hinnan ennen tilaamista. Ruokalista on tietokannassa, joten
henkilökunnan tekemä muutos näkyy heti kaikille asiakkaille. Tilauksen hinnat lasketaan
palvelimella kannan hinnoista, joten selaimessa lähetetyllä hinnalla ei voi vaikuttaa
loppusummaan.

### Käyttäjätarinat (MoSCoW)

Vaatimukset on priorisoitu MoSCoW-menetelmällä.

**Must have**

- Vieras/asiakas: käyttäjänä haluan selata sushilistaa, jotta näen ravintolan tarjonnan.
- Asiakas: käyttäjänä haluan suodattaa annoksia allergeenien ja ruokavalion (esim.
  vegaaninen, gluteeniton) mukaan, jotta löydän minulle turvalliset ruoat.
- Asiakas: käyttäjänä haluan lisätä ja muokata tuotteita ostoskorissa, jotta voin
  hallita tilaustani ennen maksamista.
- Moderaattori: työntekijänä haluan muokata annosten hintoja ja nimiä, jotta ruokalista
  pysyy ajan tasalla.
- Ylläpitäjä: adminina haluan hallita käyttäjien rooleja, jotta voin antaa uudelle
  työntekijälle moderaattorin oikeudet.

**Should have**

- Asiakas: käyttäjänä haluan nähdä omat aiemmat tilaukseni, jotta voin helposti tilata
  lempiannokseni uudelleen.
- Moderaattori: työntekijänä haluan muuttaa ravintolan aukioloaikoja suoraan
  sovelluksesta, jos ne muuttuvat juhlapyhinä.

**Could have**

- Vieras/asiakas: käyttäjänä haluan vaihtaa sivuston kielen suomen ja englannin välillä,
  jotta voin asioida omalla kielelläni.

**Won't have now**

- Asiakas: käyttäjänä haluan avata asiakaspalveluchatin, jotta voin kysyä suoraan
  henkilökunnalta kysymyksiä toimituksesta.

## 3. Sovelluksen toiminnallisuudet

**Julkiset sivut**

- **Etusivu** (`/`): hero-kuva, korostettu päivän tarjous, aukioloaika ja sijainti
- **Ruokalista** (`/menu`): 25 sushi-annosta kategorioittain, hinnat ja dieettimerkinnät
  (laktoositon, gluteeniton, vegaaninen, tulinen). Suodatus dieetin mukaan ja lajittelu
  hinnan tai nimen mukaan
- **Juomat** (`/drinks`): 7 juomaa omalla välilehdellä
- **Annoksen tiedot** (`/menu/:id`): kuva, kuvaus, hinta, dieetit ja allergeenit
- **Ostoskori** (`/cart`): rivit, määrien muutos, rivin poisto, välisumma, 10 % alennus
  yli 30 €:n ostoksista, ALV-osuus, yhteissumma ja tilauksen lähetys. Ostoskori säilyy
  sivun uudelleenlatauksessa (`localStorage`) ja määrä näkyy ylätunnisteessa
- **Rekisteröityminen ja kirjautuminen** (`/register`, `/login`)
- **Kielen vaihto** suomi / englanti

**Kirjautunut asiakas**

- **Profiili** (`/profile`): omien tietojen muokkaus, tilaushistoria ja salasanan vaihto
- Tilaukset tallentuvat käyttäjälle, joten historia säilyy kirjautumisten yli

**Henkilökunta**

- **Tilausnäkymä** (`/moderator`): kaikkien tilausten lista, tilausten sisältö ja
  tilan vaihto (uusi → valmistellaan → valmis → noudettu / peruttu)
- **Hallintapaneeli** (`/admin`): ruokalistan hallinta (lisää, muokkaa ja poista annos,
  mukaan lukien kuva, hinta, dieetit ja saatavuus) sekä päivän tarjouksen muokkaus
- Roolit tarkistetaan sekä selaimessa (`ProtectedRoute`) että palvelimella
  (`authentication.js`), joten pelkän osoitteen kirjoittaminen ei avaa sivuja

**Taustalla**

- Oma REST-API (Express 5) ja MariaDB-tietokanta: `users`, `menu_items`, `orders`,
  `order_items`
- Salasanat tallennetaan bcrypt-hasheina, kirjautuminen JWT-tokenilla (voimassa 1 h)
- Tilaus luodaan transaktiossa: hinnat haetaan `menu_items`-taulusta ja riville
  tallennetaan annoksen nimi ja hinta tilaushetkellä, joten myöhempi hinnanmuutos ei
  muuta vanhoja tilauksia
- Ruokalistan kuvat ja data tulevat yhdestä seed-tiedostosta, jokaisella koneella on
  sama 32 annoksen lista ja samat id:t
- Päivän tarjous: `database/special-deals.json` kertoo päivän annoksen ja
  alennusprosentin. Hinta luetaan aina kannasta (`npm run db:deals` tarkistaa tämän)

## 4. Rautalangat ja mock-upit

Käyttöliittymä on suunniteltu Figmassa ennen toteutusta.

- Rautalangat ja ulkoasusuunnitelma: [Figma – UI-suunnittelu](https://www.figma.com/board/KZQkhzzn2JAwfF2RzaIfOl/Untitled?node-id=0-1&t=j8AzXZwVuCpgPO0m-1)
- Toteutettu ulkoasu: <https://sushimania-seven.vercel.app/>

## 5. Ohjeet sovelluksen testaamiseen

**Julkinen demo:** <https://sushimania-seven.vercel.app/>

Voit testata joko demoa tai ajaa sovelluksen omalla koneella luvun 6 ohjeella.
Paikallisesti käyttöliittymä avautuu osoitteeseen **http://localhost:5173** ja API
osoitteeseen **http://localhost:5000**.

Testitilit tulevat tietokannan seedistä:

| Rooli   | Sähköposti            | Salasana        |
| ------- | --------------------- | --------------- |
| Admin   | `admin@sushimania.fi` | `VaihdaTama123` |
| Asiakas | `asiakas@example.fi`  | `Asiakas123`    |

Näillä askelilla löydät kaikki toiminnallisuudet:

1. **Etusivu** – avaa `/`. Näet hero-kuvan, päivän tarjouksen, aukioloajan ja sijainnin.
   Päivän tarjous vaihtuu viikonpäivän mukaan.
2. **Ruokalista** – avaa `/menu`. 25 annosta kategorioittain, hinnat ja dieettimerkinnät.
   Kokeile suodatusta (esim. vegaaninen) ja lajittelua hinnan mukaan.
3. **Annoksen tiedot** – klikkaa annosta. Kuva, kuvaus, hinta, dieetit ja allergeenit.
   Kokeile myös osoitetta `/menu/999`: näkymä kertoo, ettei annosta löytynyt.
4. **Juomat** – avaa `/drinks`. Juomat listautuvat omalla sivullaan.
5. **Kielen vaihto** – vaihda kieli suomeksi ja englanniksi ylätunnisteen valikosta.
   Tekstit vaihtuvat ilman sivun uudelleenlatausta.
6. **Rekisteröityminen** – avaa `/register` ja luo tili. Erilainen salasanan vahvistus
   antaa virheilmoituksen ja alle 8 merkin salasana hylätään.
7. **Kirjautuminen** – avaa `/login`. Väärä salasana antaa virheilmoituksen. Onnistunut
   kirjautuminen vie ruokalistaan ja profiili ilmestyy ylätunnisteeseen.
8. **Ostoskori** – lisää annoksia ruokalistalta ja avaa `/cart`. Muuta määriä, poista
   rivi ja tarkista että välisumma, alennus, ALV ja yhteissumma päivittyvät oikein.
   Täytä noutotiedot ja lähetä tilaus: sovellus näyttää tilausvahvistuksen.
9. **Profiili** – avaa `/profile`. Muokkaa nimeä tai puhelinnumeroa ja tallenna, katso
   tilaushistoria ja vaihda salasana. Kirjaudu uudelleen uudella salasanalla.
10. **Suojatut sivut** – kirjaudu ulos ja avaa `/profile` tai `/admin` suoraan
    osoiteriviltä. Sovellus ohjaa kirjautumissivulle.
11. **Hallintapaneeli** – kirjaudu admin-tilillä ja avaa `/admin`. Lisää uusi annos,
    muokkaa sen hintaa ja poista se. Tarkista `/menu`, että muutos näkyy heti.
12. **Tilausnäkymä** – kirjaudu admin-tilillä ja avaa `/moderator`. Näet tilauslistan
    sisältöineen ja voit vaihtaa tilauksen tilaa.
13. **Roolien ero** – kirjaudu asiakastilillä ja yritä avata `/admin`: sovellus ilmoittaa,
    ettei käyttöoikeutta ole.

**Rajapinnan testaus komentoriviltä:**

    # Ruokalista
    curl http://localhost:5000/api/menu

    # Kirjautuminen ja token
    curl -X POST http://localhost:5000/api/auth/login \
      -H "Content-Type: application/json" \
      -d '{"email":"admin@sushimania.fi","password":"VaihdaTama123"}'

    # Tilaukset (vaatii tokenin)
    curl http://localhost:5000/api/orders -H "Authorization: Bearer <token>"

    # Päivän tarjousten tarkistus
    cd database && npm run db:deals

## 6. Asennus ja käynnistys

**Vaatimukset:** Node.js, MariaDB ja Git. macOS: `brew install mariadb && brew services start mariadb`.

    git clone https://github.com/zhuchokz/WebRavintola.git
    cd WebRavintola

    cd frontend && npm install && cd ..
    cd backend  && npm install && cd ..
    cd database && npm install && cd ..

Luo ympäristömuuttujat:

    cp backend/.env.example backend/.env

Täytä `backend/.env` omilla arvoillasi:

    DB_HOST=127.0.0.1
    DB_NAME=sushimania
    DB_USER=root
    DB_PASSWORD=oma_salasanasi
    JWT_SECRET=pitka-satunnainen-merkkijono

Tietokanta voi olla myös pilvessä (MySQL-yhteensopiva, esim. TiDB Cloud). Silloin
`backend/.env`:iin lisätään `DB_PORT` ja `DB_SSL=true`. **Älä aja `npm run db:reset`
yhteiseen pilvikantaan** — se tyhjentää kaikki taulut.

Luo tietokanta, skeema ja demolista:

    cd backend
    npm run db:reset     # taulut, 32 annosta, 2 käyttäjää ja esimerkkitilaus
    npm run db:check     # tulostaa rivimäärät ja tarkistaa vierasavaimet

Käynnistä palvelimet kahdessa terminaalissa:

    cd backend  && npm run dev   # http://localhost:5000
    cd frontend && npm run dev   # http://localhost:5173

**Jos jokin ei toimi**

| Oire                            | Korjaus                                                 |
| ------------------------------- | ------------------------------------------------------- |
| `Access denied for user 'root'` | `backend/.env` puuttuu tai `DB_PASSWORD` on väärä       |
| `ECONNREFUSED`                  | MariaDB ei ole käynnissä: `brew services start mariadb` |
| `Unknown database 'sushimania'` | Aja `cd backend && npm run db:reset`                    |
| `Cannot find package 'mysql2'`  | Aja `cd database && npm install`                        |

## 7. Julkaisu ja ympäristöt

Sovellus julkaistaan **PaaS-periaatteella**: koodi viedään pilvipalveluihin, eikä omaa
virtuaalikonetta ylläpidetä.

| Osa                             | Palvelu                                 |
| ------------------------------- | --------------------------------------- |
| Frontend (React + Vite)         | Vercel                                  |
| Backend (Node.js + Express)     | Microsoft Azure App Service             |
| Tietokanta (MySQL-yhteensopiva) | pilvikanta, jota hallitaan HeidiSQL:llä |
| Kuvat                           | erillinen objektitallennus              |

Alkuperäinen suunnitelma oli Azure SQL -tietokanta, mutta koska sovellus käyttää
MySQL-syntaksia (`mysql2`, `schema.sql`, `menu-v1.sql`), tietokanta vaihdettiin
MySQL-yhteensopivaan pilvikantaan. Paikallinen kehitys tehdään MariaDB:llä luvun 6
ohjeella, ja yhteystiedot vaihdetaan `backend/.env`-tiedostossa.

Ympäristöt ovat erilliset: paikallisessa kehityksessä käytetään omaa kantaa, ja
demo-versio lukee pilvikantaa. Siksi `npm run db:reset` ajetaan vain paikalliseen
tietokantaan.

---

Trello: <https://trello.com/b/NwpUyzNG/ravintola>
