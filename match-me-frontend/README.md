# Match-Me Frontend

React + TypeScript + Vite frontend Match-Me rakendusele.

See `README` on elav tööfail. Lisame siia jooksvalt frontendiga seotud kokkulepped, struktuuri ja tehnilised otsused.

## Eesmärk

Frontend peab võimaldama kasutajal:

- sisse logida või konto luua
- vaadata ja muuta oma profiili
- täita ja muuta oma bio küsimustikku
- hallata soovitusi, sõbrakutseid ja ühendatud kasutajaid
- pidada vestlusi ühendatud kasutajatega

Rakendus peab töötama nii mobiilis kui desktopis ning kasutama JWT-põhist autentimist.

## Esialgne Route Map

Praegune kokkulepe frontendis:

- `/login`
  - kombineeritud login/register vaade
  - kui kasutaja on juba sisse logitud, suuna edasi avalehele või põhivaatesse
- `/profile`
  - enda profiili vaatamine
  - profiili muutmine
- `/bio`
  - enda bio küsimustiku vaatamine
  - bio andmete muutmine
- `/friends`
  - soovitused
  - sõbrakutsed
  - ühendatud kasutajad
- `/chats`
  - vestluste nimekiri
  - aktiivse vestluse vaade

Võimalik täpsustus hiljem:

- `/chats/:chatId`, kui chat vaade eraldatakse eraldi route'i alla

## Lehtede rollid

### Login

Üks ühine autentimise vaade, kus kasutaja saab:

- sisse logida
- konto registreerida
- näha valideerimis- ja serverivigu

### Profile

Leht kasutaja põhiandmete jaoks, näiteks:

- nimi või kasutajanimi
- profiilipilt
- lühikirjeldus / about me
- muu profiiliga seotud info

### Bio

Leht soovitusalgoritmi jaoks vajalike andmete haldamiseks. Siia kuuluvad biograafilised ja eelistuste andmed, mille põhjal soovitusi arvutatakse.

### Friends

Ühine tööala kolme seotud funktsiooni jaoks:

- soovitused
- saabunud või saadetud ühendusekutsed
- olemasolevad ühendused

See võib hiljem jaguneda alamvaadeteks või tab'ideks.

### Chats

Sõnumivaade, kus kasutaja saab:

- näha oma vestlusi
- avada konkreetse vestluse
- lugeda varasemat chat ajalugu
- saata uusi sõnumeid

## Esimesed frontend kokkulepped

- Kasutame React + TypeScript + Vite.
- Route'id kaitstakse autentimise põhjal.
- JWT tuleb säilitada viisil, mis toetab sessiooni taastamist lehe värskendamisel.
- Rakendus peab oskama teha esmast auth-kontrolli rakenduse käivitumisel.
- `401 Unauthorized` vastused tuleb käsitleda globaalselt.
- API lepingud ja DTO eeldused dokumenteerime jooksvalt siinsamas või eraldi docs failides.

## Routing ja auth staatus

Esialgne routing ja auth vundament on loodud.

Olemas on:

- `BrowserRouter` rakenduse ümber
- route map põhilehtedele
- placeholder page komponendid
- `ProtectedRoute` wrapper kaitstud route'idele
- `AuthProvider` ja auth context
- JWT salvestamine `localStorage` või `sessionStorage`-isse vastavalt `remember me` valikule
- logout loogika
- rakenduse käivitumisel sessiooni kontroll `GET /me` endpointiga
- MUI põhine kombineeritud `/login` vaade login ja register režiimidega

Avalik route:

- `/login`

Kaitstud route'id:

- `/`
- `/profile`
- `/bio`
- `/friends`
- `/chats`

Auth käitumine praeguses seisus:

- login ja register kasutavad sama MUI vormivaadet
- vorm toetab frontend valideerimist emaili ja parooli jaoks
- login vorm teeb backendile päringu
- register vorm teeb backendile päringu ja logib kasutaja seejärel sisse
- edukal login'il salvestatakse token valitud storage'isse ja uuendatakse app-wide auth state
- `remember me` korral kasutatakse `localStorage`-it
- kui `remember me` ei ole valitud, kasutatakse `sessionStorage`-it
- lehe värskendamisel taastatakse token storage'ist
- salvestatud token valideeritakse `GET /me` päringuga
- vigane või aegunud token eemaldatakse automaatselt
- kaitstud route'id ei avane ilma kehtiva sessioonita

See annab teistele arendajatele kasutatava auth vundamendi, mille peale saab ehitada profiili, bio, sõprade ja chat'i vaateid.

## Kaustastruktuuri põhimõtted

Praegune suund on hoida `src` jaotatud vastutuse järgi, mitte panna kogu koodi route-failidesse.

### `app`

Rakenduse kõige ülemine kiht. Siia hakkavad minema:

- routeri seadistus
- providerid
- auth bootstrap
- globaalne app konfiguratsioon

Mõte: siin pannakse rakendus kokku, aga äriloogika ise elab mujal.

### `pages`

Route-taseme vaated. Iga suurem leht võib olla oma alamkaustas, näiteks:

- `pages/login`
- `pages/profile`
- `pages/bio`
- `pages/friends`
- `pages/chats`

Siia lähevad:

- lehe põhikomponent
- route'iga seotud paigutus
- lehespetsiifiline koosteloogika

Siia ei tasu koguda kogu API ja state loogikat. `pages` kiht peaks pigem ühendama feature'd ja UI komponendid tervikuks.

### `features`

Äriloogika ja funktsionaalsus teemade kaupa. Näiteks:

- `features/auth`
- `features/profile`
- `features/bio`
- `features/friends`
- `features/chat`

Siia võivad minna:

- teemaspetsiifilised komponendid
- custom hook'id
- state loogika
- mapperid
- valideerimisreeglid
- konkreetse funktsiooni API kasutus

Kui mingi asi kuulub selgelt ühe domeeni alla, siis on see tavaliselt `features` kausta kandidaat.

### `components`

Üldkasutatavad komponendid, mida saab kasutada eri lehtedel ja eri feature'tes.

Soovituslik jaotus:

- `components/ui`
- `components/layout`
- `components/feedback`

Näited:

- `ui`: nupp, input, textarea, modal, card
- `layout`: navigeerimine, lehe raam, header, sidebar
- `feedback`: loader, error panel, empty state

Kui komponent ei kuulu ühe konkreetse feature alla ja on korduvkasutatav, siis võiks ta olla siin.

### `api`

Backendiga suhtlemise kiht. Siia hakkavad minema:

- HTTP kliendi baasloogika
- auth headeri lisamine
- request helperid
- endpointide kaupa jaotatud API failid

Eesmärk on vältida olukorda, kus `fetch` või `axios` kutsed on laiali igas komponendis.

### `hooks`

Üldised custom hook'id, mis ei kuulu ainult ühe feature alla.

Näiteks:

- akna suurusega seotud hook
- debounce hook
- muud korduvkasutatavad React hook'id

Kui hook teenindab ainult ühte domeeni, siis võib ta sobida paremini vastava `features` kausta sisse.

### `types`

Jagatud TypeScript tüübid ja liidesed.

Näiteks:

- `User`
- `Profile`
- `Bio`
- `Chat`
- `Message`

Siia lähevad tüübid, mida kasutatakse mitmes kohas.

## Auth tokeni hoidmine

Praegune kokkulepe on hoida JWT tokenit frontendis kahel viisil:

- `localStorage`, kui kasutaja valib `remember me`
- `sessionStorage`, kui kasutaja `remember me` valikut ei tee

`AuthProvider` taastab sessiooni rakenduse käivitumisel storage'ist ja valideerib tokeni `GET /me` endpointiga.

See on teadlik kompromiss, mitte productioni ideaalvariant. Nii `localStorage` kui `sessionStorage` on XSS rünnete korral haavatavamad kui `httpOnly` cookie, seega peame vältima kasutaja sisendi toore HTML-na renderdamist ja hoidma Reacti vaikimisi turvalise renderduse kasutuses.

### `utils`

Puhtad abifunktsioonid, mis ei sõltu Reactist.

Näiteks:

- kuupäeva vormindamine
- andmete teisendamine
- lihtsad kontrollifunktsioonid

### `assets`

Staatilised failid, näiteks:

- ikoonid
- pildid
- illustratsioonid

### `styles`

Globaalne või jagatud stiilikiht, kui otsustate hoida osa stiile eraldi failides.

## Kaustade eristamise rusikareegel

- Kui asi esindab route'i, siis ta kuulub enamasti `pages` alla.
- Kui asi lahendab ühe konkreetse ärifunktsiooni, siis ta kuulub enamasti `features` alla.
- Kui asi on korduvkasutatav UI või layout, siis ta kuulub enamasti `components` alla.
- Kui asi suhtleb backendiga, siis ta kuulub enamasti `api` alla.
- Kui asi on lihtsalt abifunktsioon ilma Reactita, siis ta kuulub enamasti `utils` alla.

## Järgmised sammud

- paika panna API kliendi põhireeglid
- hakata ehitama `profile`, `bio`, `friends` ja `chats` lehtede päris skeleton'e
- lisada ühtne API helper auth headeri ja veakäsitluse jaoks
- täiendada auth voogu `401 Unauthorized` globaalse käsitlusega

## Märkused

- Backend endpointid ja frontend route'id ei pea olema üks-ühele sama nimega.
- Kui frontend struktuur muutub, uuendame seda faili kohe, et tiimil oleks ühine arusaam.
