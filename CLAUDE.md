# CLAUDE.md — Scan Pay Go

Ovaj fajl daje kontekst pre početka rada na kodu. Pročitaj ga u celosti pre prve izmene.

## Šta je ovo

Scan Pay Go je QR naplata za stolom za kafiće i restorane u Beogradu. Gost skenira QR kod na stolu, vidi svoj račun, bira način deljenja i bakšiš, i plaća preko IPS-a (Instant Payment System, Srbija) — bez čekanja konobara. Konobar dobija potvrdu uplate u realnom vremenu na svojoj tabli.

**Faza projekta:** rana validacija. Postoji koncept dokument, interaktivni HTML pitch demo i ova aplikacija se sada gradi kao pravi MVP za pilot sa jednim nezavisnim kafićem u Beogradu. Cilj nije skaliranje — cilj je da jedan pravi sto u jednom lokalu radi od skeniranja do potvrđenog plaćanja.

## Stack

- **Next.js** (React + TypeScript, App Router)
- **Supabase** (Postgres + Auth + Realtime)
- **Tailwind CSS** + **shadcn/ui**
- **Monri WSPay** — PSP partner za IPS plaćanja (ne gradimo sopstvenu bankarsku infrastrukturu)
- **Vercel** — hosting
- Faza 2 samo: **Resend** (email), **Recharts** (grafikoni)

## Ključne odluke (ne preispituj ih bez razloga)

- Partnerstvo sa licenciranim PSP-om (Monri WSPay) umesto sopstvene platne infrastrukture.
- Fiskalna/POS integracija se **odlaže do posle pilota**. Za MVP, konobar ručno unosi stavke računa (korak 1.3) — IPS QR generisanje radi na vrhu postojećeg fiskalnog procesa koji konobar i dalje sprovodi.
- Reselling gotovog rešenja nije opcija — globalni igrači (npr. Sunday) nemaju IPS integraciju, lokalni igrači rade samo QR menije, ne i naplatu.
- Go-to-market cilja nezavisne kafiće gde je vlasnik/menadžer donosilac odluke, ne lance sa slojevitim odobravanjem.
- Cilj je održiv mali biznis, ne brzorastući startup — tržište u Srbiji je realno ograničeno na nekoliko stotina lokala.

## Redosled rada — poštuj zavisnosti

Ne preskači faze. Svaki korak zavisi od prethodnih:

1. **Faza 0** (postavka: projekat, Supabase šema, auth, dizajn sistem, deploy skeleta) mora biti gotova pre bilo koje prave funkcije.
2. **Faza 1** (MVP) — koraci 1.1 do 1.11, redosled je bitan:
   - 1.1 stolovi + QR → 1.2 prikaz računa → 1.3 ručni unos stavki (konobar)
   - 1.4 deljenje i 1.5 bakšiš zavise od 1.2 (moraš znati šta se deli pre nego što praviš ekran)
   - 1.6 IPS integracija zavisi od 1.4 i 1.5 (moraš znati tačan finalni iznos pre pokretanja plaćanja)
   - 1.7 webhook zavisi od 1.6
   - 1.8 realtime tabla konobara zavisi od 1.7
   - 1.9 poziv konobara zavisi od 1.8 (isti realtime mehanizam)
   - 1.10 detalj stola i 1.11 pregled transakcija dolaze na kraju
3. **Faza 2** (izveštaji, email potvrde, sigurnosno i UX poliranje, multi-lokacija) se ne dodiruje dok osnovni tok skeniranje → plaćanje stvarno ne radi na jednom pilot stolu.

Pun plan sa detaljima po koraku je u `plan-implementacije-scan-pay-go.md` u ovom projektu — konsultuj ga za tačne zadatke, rezultate i napomene po koraku pre nego što počneš bilo koji korak.

## Struktura ruta

**Gost:** `/sto/[slug]` → `/sto/[slug]/deljenje` → `/sto/[slug]/baksis` → `/sto/[slug]/placanje` → `/sto/[slug]/potvrda`

**Konobar:** `/prijava`, `/konobar` (tabla, realtime), `/konobar/sto/[slug]` (detalj i unos)

**Admin:** `/admin/stolovi`, `/admin/meni`, `/admin/transakcije`, `/admin/izvestaji` (Faza 2)

**API:** `/api/sto/[slug]`, `/api/sto/[slug]/poziv-konobara`, `/api/placanje/pokreni`, `/api/placanje/webhook`, `/api/admin/stolovi`, `/api/admin/meni`

## Šema baze (Supabase)

`tables` (stolovi), `menu_items` (stavke menija), `bill_items` (stavke na trenutnom računu stola), `payments` (transakcije), `staff` (konobar/admin nalozi). RLS (Row Level Security) mora biti uključen na svakoj tabeli od momenta kreiranja, ne naknadno.

## Dizajn sistem

- Pozadina (tamna): `#0B1220`
- Akcentna (uspeh/potvrda): `#10B981` zelena
- Sekundarna (linkovi/akcije): `#2563EB` plava
- Tekst na tamnom: `#FFFFFF` primarni, `#94A3B8` sekundarni
- Kartice: `#FFFFFF`, `rounded-2xl`, `shadow-md`
- Font: sistemski sans-serif (Inter), bold naslovi, telo min. 16px za čitljivost na telefonu
- Gost-ekrani su mobile-first — svaki ekran testiraj na malom ekranu

## Bezbednosna pravila — nikad ne preskači

- **Webhook potpis:** svaki poziv na `/api/placanje/webhook` mora proveriti potpis/autentičnost pre upisa u bazu. Bez ove provere, bilo ko ko zna URL može lažirati "plaćeno" status.
- **Idempotencija webhook-a:** proveri da transakcija već ne postoji pre upisa — retry pozivi su normalni kod payment provajdera.
- **RLS na svakoj tabeli** od trenutka kreiranja — tiho vraćanje praznih rezultata bez greške je čest simptom loše podešenog RLS-a.
- **`.env.local` u `.gitignore`** — proveri odmah na početku projekta, pre prvog tajnog ključa.
- Environment varijable se ručno unose i na Vercel-u — ne prelaze automatski iz `.env.local`.
- Nikad ne testiraj IPS plaćanje pravim novcem dok webhook (korak 1.7) nije potvrđeno ispravan u sandbox okruženju.
- Fizička zamena QR koda (napadač lepi svoju nalepnicu preko originalne) je poznat rizik iz terenskog istraživanja — rešava se u Fazi 2 (koraku 2.3), ne pre toga.

## Poznate zamke (iz plana implementacije)

| Problem | Rešenje |
|---|---|
| Supabase upiti tiho ne vraćaju ništa | Proveri RLS pravila prvo |
| Radi lokalno, ne radi na Vercel-u | Proveri env varijable na Vercel-u |
| Tabla konobara se ne osvežava | Proveri da li je Realtime uključen za tu tabelu |
| Webhook prima lažne pozive | Uvek proveri Monri potpis pre upisa |
| Duplo evidentirano plaćanje | Proveri da transakcija ne postoji pre upisa (retry) |
| QR kod vodi na localhost | Generiši QR kodove tek posle deploy-a na finalni domen |
| Tailwind klase se ne primenjuju u produkciji | Ne sastavljaj klase dinamički (`bg-${color}`) |

## Kako da radiš sa mnom na ovom projektu

- Piši i komentare i UI tekst na srpskom (ćirilica/latinica po dogovoru, podrazumevano latinica), pošto su gosti i konobari lokalno stanovništvo.
- Ne dodaji funkcionalnost van trenutnog koraka iz plana bez pitanja — ovaj projekat ima istoriju prebrzog prelaska na sledeću stvar pre validacije. Ako predlažeš da preskočiš napred ili dodaš nešto van plana, reci to eksplicitno i zašto.
- Kad završiš korak, proveri da li rezultat odgovara "Rezultat" opisu tog koraka iz `plan-implementacije-scan-pay-go.md` pre nego što pređeš dalje.
- Drži se postojećeg dizajn sistema i palete boja — ne uvodi nove boje ili fontove bez razloga.
- Za bilo šta vezano za Monri WSPay integraciju, radi prvo u sandbox okruženju i eksplicitno naznači kad nešto zahteva prelazak na produkciju.