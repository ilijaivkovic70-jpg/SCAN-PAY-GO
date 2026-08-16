# Plan implementacije — Scan Pay Go
### QR naplata za stolom, plan gradnje MVP-a

**Stack:** Next.js (React + TypeScript) · Supabase (Postgres + Auth + Realtime) · Tailwind CSS · shadcn/ui · Monri WSPay (IPS) · Vercel (hosting) · Resend (email, Faza 2) · Recharts (grafikoni, Faza 2)

---

## Faza 0 — Postavka

Cilj ove faze: postaviti temelj na kome sve ostalo može da se gradi. Posle ove faze nema još nijedne "prave" funkcije, ali sve što dolazi posle gradi se na stabilnim temeljima.

### 0.1 — Inicijalizacija projekta

**Opis:** Pravimo prazan Next.js projekat sa TypeScript-om, povezujemo ga sa GitHub repozitorijumom, i podešavamo osnovnu strukturu foldera.

**Zadaci:**
- Pokreni `npx create-next-app@latest scan-pay-go` (TypeScript, App Router, Tailwind uključen odmah)
- Napravi GitHub repozitorijum i push-uj prvi commit
- Struktura foldera: `app/`, `components/`, `lib/`, `types/`
- Dodaj `.env.local` u `.gitignore` (nikad ne push-uj tajne ključeve)

**Rezultat:** Prazan Next.js sajt se pokreće lokalno (`npm run dev`) i vidljiv je na `localhost:3000`.

**Napomena:** Početnici često zaborave `.env.local` u `.gitignore` pa im ključevi završe javno na GitHub-u. Proveri odmah na početku, pre nego što uopšte dodaš prvi tajni ključ.

---

### 0.2 — Supabase baza i šema podataka

**Opis:** Pravimo Supabase projekat i definišemo osnovne tabele koje će koristiti ceo sistem: stolovi, računi/stavke, transakcije, korisnici (konobar/admin).

**Zadaci:**
- Napravi projekat na supabase.com
- Tabele: `tables` (sto), `menu_items` (stavke menija), `bill_items` (stavke na trenutnom računu stola), `payments` (transakcije), `staff` (konobar/admin nalozi)
- Uključi Row Level Security (RLS) na svim tabelama odmah, čak i ako su pravila prosta
- Poveži projekat sa Next.js aplikacijom preko `@supabase/supabase-js`

**Rezultat:** Baza postoji, tabele su kreirane, aplikacija se uspešno povezuje i može da izvrši testni upit (npr. `SELECT * FROM tables`).

**Napomena:** RLS (Row Level Security) je najčešća zamka za početnike u Supabase-u — ako ga ne podesiš, ili svako vidi sve podatke, ili niko ne vidi ništa (upiti tiho ne vraćaju ništa, bez jasne greške). Podesi pravila odmah kad napraviš tabelu, ne na kraju.

---

### 0.3 — Autentifikacija za konobara i admina

**Opis:** Gost se nikad ne loguje, ali konobar i admin moraju imati zaštićen pristup svojim ekranima. Koristimo Supabase Auth.

**Zadaci:**
- Uključi email/lozinka prijavu u Supabase Auth
- Napravi stranicu `app/prijava/page.tsx`
- Napravi "middleware" koji štiti rute `/konobar/*` i `/admin/*` od neulogovanih korisnika
- Ručno kreiraj prvi admin nalog (tebe) preko Supabase dashboard-a

**Rezultat:** Neulogovan korisnik ne može da pristupi `/konobar` ili `/admin` stranicama — automatski se preusmerava na prijavu. Ulogovan korisnik prolazi.

**Napomena:** Next.js middleware za proveru sesije ume da bude zbunjujući jer se sesija proverava i na serveru i na klijentu. Drži se zvanične Supabase + Next.js dokumentacije za "Server-Side Auth" umesto da praviš sopstveno rešenje.

---

### 0.4 — Dizajn sistem (Tailwind + shadcn/ui)

**Opis:** Postavljamo vizuelni jezik aplikacije (boje, tipografija, komponente) pre nego što počnemo da pravimo prave ekrane, da ne bismo kasnije prepravljali sve iznova.

**Zadaci:**
- Inicijalizuj shadcn/ui (`npx shadcn@latest init`)
- Definiši boje u `tailwind.config.ts` prema dizajn sistemu (vidi sekciju niže)
- Uvezi osnovne komponente: `Button`, `Card`, `Dialog`, `Badge`
- Napravi jedan test ekran koji koristi sve boje i komponente, da vizuelno provериш da sve radi

**Rezultat:** Postoji paleta boja i biblioteka komponenti spremna za upotrebu u svim narednim koracima.

---

### 0.5 — Deploy skeleta

**Opis:** Postavljamo prazan projekat na Vercel odmah, pre nego što ima bilo kakvu pravu funkciju, da bismo rano otkrili probleme sa environment varijablama i konfiguracijom.

**Zadaci:**
- Poveži GitHub repozitorijum sa Vercel nalogom
- Unesi Supabase ključeve kao environment varijable na Vercel-u (ne samo lokalno)
- Proveri da produkcioni sajt radi i da se povezuje na Supabase

**Rezultat:** Sajt je dostupan na javnom `*.vercel.app` linku i radi identično kao lokalno.

**Napomena:** Environment varijable koje radi lokalno u `.env.local` **ne** prelaze automatski na Vercel — moraš ih ručno uneti u Vercel podešavanjima. Ovo je čest uzrok "radi kod mene, ne radi na sajtu" problema.

---

## Faza 1 — MVP (srž)

Cilj ove faze: napraviti najmanju verziju koja stvarno radi za jedan pilot sto u jednom lokalu — od skeniranja koda do potvrđenog plaćanja.

### 1.1 — Model stolova i generisanje QR koda

**Opis:** Svaki sto dobija jedinstven identifikator i QR kod koji vodi na njegovu stranicu.

**Zadaci:**
- Dodaj stolove u tabelu `tables` (broj stola, jedinstveni `slug`, npr. `sto-7`)
- Napravi funkciju koja generiše QR kod za URL `tvojdomen.rs/sto/sto-7` (biblioteka `qrcode`)
- Napravi admin stranicu `app/admin/stolovi/page.tsx` gde se QR kodovi mogu pregledati i preuzeti za štampu

**Rezultat:** Za svaki sto u bazi postoji QR kod koji se može odštampati i zalepiti na sto, i koji vodi na ispravnu stranicu.

---

### 1.2 — Gost: stranica stola i prikaz računa

**Opis:** Prva stvarna stranica koju gost vidi kad skenira kod — prikaz trenutnih stavki na računu njegovog stola.

**Zadaci:**
- Napravi rutu `app/sto/[slug]/page.tsx`
- Povuci stavke računa za dati sto iz tabele `bill_items`
- Prikaži listu stavki, količine, cene i ukupan zbir
- Dodaj vidljivo dugme "Pozovi konobara" (funkcionalnost dolazi u koraku 1.9)

**Rezultat:** Skeniranje QR koda otvara stranicu koja prikazuje pravi (ne izmišljen) račun za taj sto, povučen iz baze.

---

### 1.3 — Admin/konobar: ručni unos stavki računa

**Opis:** Pošto nemamo POS integraciju za MVP, neko mora ručno da unese stavke računa za dati sto — konobar ili ti tokom pilota.

**Zadaci:**
- Napravi formu u `app/konobar/sto/[slug]/page.tsx` za dodavanje/uklanjanje stavki iz menija na račun stola
- Poveži formu sa `menu_items` tabelom (biranje iz postojećeg menija) i `bill_items` (dodavanje na sto)
- Dugme "Zatvori/resetuj sto" za novi ciklus posle plaćanja

**Rezultat:** Konobar može u realnom vremenu da doda stavku na sto, i ta stavka se odmah pojavljuje kad gost otvori stranicu svog stola.

---

### 1.4 — Gost: izbor deljenja računa

**Opis:** Gost bira da li plaća ceo račun, jednak deo, ili bira konkretne stavke koje sam plaća.

**Zadaci:**
- Napravi korak `app/sto/[slug]/deljenje/page.tsx`
- Opcija "Jednaki delovi" — stepper za broj ljudi, prikaz iznosa po osobi
- Opcija "Svako svoje" — čekiranje pojedinačnih stavki iz računa
- Sačuvaj izbor u lokalnom stanju (React state) pre prelaska na sledeći korak

**Rezultat:** Gost bira način deljenja i vidi tačan iznos koji on lično treba da plati, pre nego što pređe na bakšiš.

---

### 1.5 — Gost: izbor bakšiša

**Opis:** Poslednji korak pre plaćanja — gost bira procenat bakšiša ili unosi svoj iznos.

**Zadaci:**
- Napravi korak `app/sto/[slug]/baksis/page.tsx`
- Dugmad (chip-ovi) 0% / 10% / 15% / 20% + opcija za ručni unos
- Prikaz finalnog iznosa za plaćanje (osnovni iznos + bakšiš)

**Rezultat:** Gost vidi tačan finalni iznos koji će platiti i potvrđuje ga pre prelaska na plaćanje.

---

### 1.6 — IPS integracija preko Monri WSPay

**Opis:** Zamenjujemo simulirano plaćanje iz demoa pravim pozivom ka Monri WSPay API-ju koji pokreće IPS plaćanje.

**Zadaci:**
- Napravi Monri WSPay nalog (test/sandbox okruženje prvo)
- API ruta `app/api/placanje/pokreni/route.ts` koja šalje zahtev ka Monri sa iznosom i identifikatorom stola
- Gost se preusmerava na Monri/bankovni tok za potvrdu plaćanja
- Testiraj ceo tok u sandbox okruženju pre prelaska na prava plaćanja

**Rezultat:** Klik na "Plati" gosta stvarno prebacuje u tok plaćanja (test okruženje), a ne u lažnu simulaciju.

**Napomena:** Nikad ne testiraj sa pravim novcem dok ne budeš potpuno siguran da webhook (korak 1.7) radi ispravno — inače rizikuješ da primiš uplatu, a sistem je nikad ne registruje kao plaćenu.

---

### 1.7 — Webhook za potvrdu plaćanja

**Opis:** Kada Monri potvrdi da je plaćanje uspelo, on šalje obaveštenje (webhook) tvom serveru, koji onda ažurira status stola u bazi.

**Zadaci:**
- API ruta `app/api/placanje/webhook/route.ts` koja prima Monri obaveštenja
- Proveri potpis/autentičnost webhook poziva (obavezno, iz bezbednosnih razloga)
- Upiši transakciju u tabelu `payments` i ažuriraj status stola u `tables`

**Rezultat:** Kada gost uspešno plati, status njegovog stola se automatski menja u bazi, bez ručne intervencije.

**Napomena:** Ako ne proveravaš potpis webhook poziva, bilo ko ko zna tvoj URL može da pošalje lažno "plaćeno je" obaveštenje. Ovo je ozbiljna sigurnosna rupa — uvek proveri potpis pre nego što upišeš bilo šta u bazu.

---

### 1.8 — Real-time tabla konobara

**Opis:** Konobar treba da vidi status svih stolova uživo, bez ručnog osvežavanja stranice.

**Zadaci:**
- Napravi rutu `app/konobar/page.tsx` sa grid prikazom svih stolova
- Poveži se na Supabase Realtime kanal koji prati promene u tabeli `tables` i `payments`
- Boja/status po stolu: aktivan (sivo), poziva konobara (žuto), plaćeno (zeleno)

**Rezultat:** Kad gost plati ili pozove konobara, tabela konobara se menja u realnom vremenu, bez da iko ručno osvežava stranicu.

**Napomena:** Realtime u Supabase mora se posebno uključiti po tabeli (nije automatski uključen za svaku novu tabelu) — ako tabela konobara "ne reaguje", prva stvar koju proveri je da li je Realtime uključen za tu tabelu u Supabase podešavanjima.

---

### 1.9 — Dugme "Pozovi konobara"

**Opis:** Gost može da pozove konobara jednim dodirom, bez ustajanja ili mahanja rukom.

**Zadaci:**
- API ruta `app/api/sto/[slug]/poziv-konobara/route.ts` koja upisuje poziv u bazu (npr. polje `needs_attention` na tabeli `tables`)
- Poveži dugme sa stranice 1.2 sa ovom rutom
- Ovaj upis se odmah vidi na tabli konobara (koristi realtime iz 1.8)

**Rezultat:** Klik na "Pozovi konobara" se odmah pojavljuje kao žuti status na konobarskoj tabli.

---

### 1.10 — Detalj stola za konobara

**Opis:** Klik na sto na tabli otvara detaljan pregled — trenutni račun, status plaćanja, mogućnost izmene.

**Zadaci:**
- Ruta `app/konobar/sto/[slug]/page.tsx` (proširuje se na koraku 1.3)
- Prikaz istorije plaćanja za taj sto (ako je deljeno, ko je sve platio)
- Dugme za resetovanje stola posle završenog obroka

**Rezultat:** Konobar jednim klikom vidi sve relevantno o jednom stolu i može da ga pripremi za sledeće goste.

---

### 1.11 — Admin: pregled transakcija

**Opis:** Osnovna stranica gde ti, kao vlasnik pilota, možeš da proveriš da sistem stvarno radi — istorija svih uplata.

**Zadaci:**
- Ruta `app/admin/transakcije/page.tsx`
- Tabela: vreme, sto, iznos, bakšiš, status
- Filter po datumu

**Rezultat:** Postoji mesto gde se vidi kompletna istorija plaćanja, korisno za proveru tokom pilota i za buduće pitch-eve.

---

## Faza 2 — Proširenja i poliranje

Cilj ove faze: sve što pilot čini ubedljivijim i pripremljenijim za sledeći krug — ali ništa od ovoga nije neophodno da bi MVP radio.

### 2.1 — Izveštaji i grafikoni za admina

**Opis:** Vizuelni prikaz metrike koju si planirao da pratiš tokom pilota (vreme naplate, % QR korišćenja, prosečan bakšiš).

**Zadaci:**
- Ruta `app/admin/izvestaji/page.tsx`
- Grafikoni preko Recharts: promet po satu, prosečan bakšiš QR vs. gotovina/kartica
- Izvoz podataka u CSV za dalju analizu

**Rezultat:** Vlasnik/ti imate vizuelni pregled metrike koju ste planirali da pratite tokom pilota.

---

### 2.2 — Email potvrde

**Opis:** Gost dobija email potvrdu plaćanja, korisno za njegovu evidenciju i za tvoj professionalni utisak.

**Zadaci:**
- Poveži Resend API
- Template email potvrde (iznos, sto, vreme, lokal)
- Opciono polje za email na koraku plaćanja (nije obavezno)

**Rezultat:** Gost koji unese email dobija potvrdu plaćanja odmah posle uspešne transakcije.

---

### 2.3 — Sigurnosno poliranje

**Opis:** Adresiranje rizika koji si već identifikovao — fizička zamena QR koda (skidanje para preko lažnih nalepnica).

**Zadaci:**
- Dodaj vremenski istekli token u URL stola (QR kod nije statičan zauvek, već se periodično rotira ili validira protiv baze)
- Rate limiting na API rutama za plaćanje (sprečava zloupotrebu)
- Provera da URL stola zaista odgovara aktivnom stolu u tom lokalu pre prikazivanja iznosa

**Rezultat:** Sistem ima osnovnu zaštitu protiv najočiglednijeg rizika koji si identifikovao u terenskom istraživanju (fizička zamena koda).

---

### 2.4 — UX poliranje

**Opis:** Sitna unapređenja koja čine aplikaciju da deluje gotovo, a ne kao prototip.

**Zadaci:**
- Loading animacije između koraka (skeleton stanja umesto praznog ekrana)
- Jasne poruke o grešci (npr. "Plaćanje nije uspelo, pokušaj ponovo")
- Animacija potvrde plaćanja (kratka "checkmark" animacija)
- Provera da sve radi na malim ekranima (mobile-first je već pristup, ali treba testirati na stvarnim telefonima)

**Rezultat:** Aplikacija se oseća kao gotov proizvod, ne kao radna verzija.

---

### 2.5 — Multi-lokacijski admin (opciono, po potrebi)

**Opis:** Ako posle prvog pilota dobiješ drugog klijenta, admin panel treba da podržava više lokala odjednom.

**Zadaci:**
- Dodaj tabelu `venues` (lokal) i poveži je sa `tables`, `menu_items`
- Admin login sada bira/vidi samo svoj lokal (RLS pravilo po `venue_id`)

**Rezultat:** Sistem podržava više nezavisnih lokala bez mešanja podataka između njih.

---

### 2.6 — Priprema za POS/fiskalnu integraciju (kasnije, van ovog plana)

**Opis:** Ne gradi se sada — ovo je samo mesto gde u kodu ostavljaš "kuku" (hook) za buduću automatizaciju unosa računa, kada pilot pokaže da ima smisla ulagati dalje.

**Zadaci:**
- Dokumentuj gde tačno u kodu ručni unos (korak 1.3) treba da bude zamenjen automatskim pozivom ka POS-u
- Ne implementiraj ništa dok nemaš potvrđenog partnera i pristup njihovom API-ju

**Rezultat:** Jasna tačka u kodu gde buduća integracija ulazi, bez nepotrebnog ranog investiranja.

---

## Definicija gotovog po fazama

| Faza | Definicija gotovog |
|---|---|
| Faza 0 | Prazan, ali funkcionalan i deployovan projekat sa bazom, prijavom i dizajn sistemom — spreman za pravu funkcionalnost. |
| Faza 1 | Gost može da skenira sto, izabere deljenje i bakšiš, stvarno plati preko IPS-a, a konobar to vidi uživo na tabli — jedan pravi sto u jednom lokalu je pilot-spreman. |
| Faza 2 | Sistem ima izveštaje, email potvrde, osnovnu sigurnosnu zaštitu i uglađen izgled — spreman za pokazivanje sledećem krugu klijenata ili investitora. |

---

## Mapa stranica i ruta

### Stranice — Gost
| Ruta | Opis |
|---|---|
| `/sto/[slug]` | Prikaz računa stola |
| `/sto/[slug]/deljenje` | Izbor načina deljenja |
| `/sto/[slug]/baksis` | Izbor bakšiša |
| `/sto/[slug]/placanje` | Pokretanje plaćanja |
| `/sto/[slug]/potvrda` | Potvrda uspešnog plaćanja |

### Stranice — Konobar
| Ruta | Opis |
|---|---|
| `/prijava` | Login za konobara/admina |
| `/konobar` | Tabla svih stolova (realtime) |
| `/konobar/sto/[slug]` | Detalj i unos stavki za jedan sto |

### Stranice — Admin
| Ruta | Opis |
|---|---|
| `/admin/stolovi` | Upravljanje stolovima i QR kodovima |
| `/admin/meni` | Upravljanje stavkama menija |
| `/admin/transakcije` | Istorija plaćanja |
| `/admin/izvestaji` | Grafikoni i metrika (Faza 2) |

### API rute
| Ruta | Metod | Opis |
|---|---|---|
| `/api/sto/[slug]` | GET | Podaci o stolu i trenutnom računu |
| `/api/sto/[slug]/poziv-konobara` | POST | Slanje poziva konobaru |
| `/api/placanje/pokreni` | POST | Pokretanje IPS plaćanja preko Monri |
| `/api/placanje/webhook` | POST | Prijem potvrde plaćanja od Monri |
| `/api/admin/stolovi` | GET/POST | CRUD nad stolovima |
| `/api/admin/meni` | GET/POST | CRUD nad stavkama menija |

---

## Dizajn sistem

**Boje** (na osnovu postojeće pitch prezentacije)
- Pozadina (tamna): `#0B1220` (tamno teget/navy)
- Akcentna boja (uspeh, potvrda): `#10B981` (zelena)
- Sekundarna boja (linkovi, akcije): `#2563EB` (plava)
- Tekst na tamnoj pozadini: `#FFFFFF` / `#94A3B8` (sivkasta za sekundarni tekst)
- Kartice (na svetloj pozadini gostinskih ekrana): `#FFFFFF` sa `rounded-2xl` uglovima

**Tipografija**
- Naslovi: bold, sistemski sans-serif font (npr. Inter), velike veličine za brzu čitljivost na telefonu
- Telo teksta: regularna težina, dovoljno velika za čitanje na malom ekranu (min. 16px)

**Senke i uglovi**
- Kartice: blaga senka (`shadow-md`), zaobljeni uglovi (`rounded-2xl`)
- Dugmad: puna boja za primarnu akciju (Plati), providna/outline za sekundarnu (Pozovi konobara)

**Animacije**
- Prelaz između koraka (deljenje → bakšiš → plaćanje): blagi fade/slide
- Potvrda plaćanja: kratka checkmark animacija (ne duže od 1-2 sekunde)
- Tabla konobara: blaga animacija promene boje statusa stola, da promena bude primetna ali ne nametljiva

---

## Česte greške i rešenja

| Problem | Rešenje |
|---|---|
| Upiti u Supabase ne vraćaju podatke, bez greške | Proveri RLS (Row Level Security) pravila na tabeli — najčešći uzrok "tihog" neuspeha |
| "Radi kod mene, ne radi na Vercel-u" | Proveri da su sve environment varijable ručno unete i na Vercel-u, ne samo lokalno |
| Tabla konobara se ne osvežava uživo | Proveri da je Realtime uključen za tu konkretnu tabelu u Supabase podešavanjima |
| Webhook prima lažne pozive | Uvek proveri Monri potpis pre upisa u bazu, nikad ne veruj sadržaju bez provere |
| Duplo evidentirano plaćanje | Webhook servisi ponekad šalju isti poziv više puta (retry) — proveri da li transakcija već postoji pre upisa |
| QR kod vodi na `localhost` posle deploy-a | Generiši QR kodove tek posle deploy-a na finalni domen, ne tokom lokalnog razvoja |
| Tailwind klase se "ne primenjuju" u produkciji | Izbegavaj dinamički sastavljanje imena klasa (npr. `bg-${color}`) — Tailwind ih ne prepoznaje pri build-u |

---

## Napomene o zavisnostima

- Ceo **Korak 1.x** zavisi od kompletirane **Faze 0** (baza, prijava, dizajn sistem moraju postojati prvi).
- Korak 1.4 i 1.5 (deljenje, bakšiš) zavise od 1.2 (prikaz računa) — moraš znati šta se deli pre nego što praviš ekran za deljenje.
- Korak 1.6 (IPS integracija) zavisi od 1.4 i 1.5 — moraš znati tačan finalni iznos pre nego što pokreneš plaćanje.
- Korak 1.7 (webhook) zavisi od 1.6 — nema šta da potvrđuje dok plaćanje nije pokrenuto.
- Korak 1.8 (realtime tabla) zavisi od 1.7 — tabla prikazuje promene statusa koje webhook upisuje.
- Korak 1.9 (poziv konobara) zavisi od 1.8 — koristi isti realtime mehanizam.
- **Faza 2 u celosti** zavisi od kompletirane Faze 1 — ne dodaji poliranje pre nego što osnovni tok od skeniranja do plaćanja stvarno radi na jednom pilot stolu.
