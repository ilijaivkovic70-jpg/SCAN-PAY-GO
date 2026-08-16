import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const boje = [
  { naziv: "Pozadina", varijabla: "--background", hex: "#0B1220" },
  { naziv: "Uspeh / potvrda", varijabla: "--secondary (accent)", hex: "#10B981" },
  { naziv: "Sekundarna (linkovi/akcije)", varijabla: "--primary", hex: "#2563EB" },
  { naziv: "Tekst primarni", varijabla: "--foreground", hex: "#FFFFFF" },
  { naziv: "Tekst sekundarni", varijabla: "--muted-foreground", hex: "#94A3B8" },
];

export default function DizajnTestPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-8 px-4 py-10">
      <header>
        <h1 className="text-2xl font-bold">Dizajn sistem — test ekran</h1>
        <p className="mt-1 text-muted-foreground">
          Vizuelna provera palete boja i osnovnih komponenti (korak 0.4).
        </p>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Paleta boja</h2>
        <div className="flex flex-col gap-2">
          {boje.map((boja) => (
            <div
              key={boja.hex}
              className="flex items-center gap-3 rounded-2xl bg-card p-3 shadow-md"
            >
              <div
                className="h-10 w-10 shrink-0 rounded-lg border border-black/10"
                style={{ backgroundColor: boja.hex }}
              />
              <div className="flex flex-col">
                <span className="text-sm font-medium text-card-foreground">
                  {boja.naziv}
                </span>
                <span className="text-xs text-muted-foreground">
                  {boja.varijabla} · {boja.hex}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Dugmad (Button)</h2>
        <div className="flex flex-wrap gap-2">
          <Button>Plati račun</Button>
          <Button variant="secondary">Potvrđeno</Button>
          <Button variant="outline">Otkaži</Button>
          <Button variant="ghost">Pozovi konobara</Button>
          <Button variant="destructive">Obriši stavku</Button>
          <Button variant="link">Detalji plaćanja</Button>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Značke (Badge)</h2>
        <div className="flex flex-wrap gap-2">
          <Badge>Novo</Badge>
          <Badge variant="secondary">Plaćeno</Badge>
          <Badge variant="outline">Na čekanju</Badge>
          <Badge variant="destructive">Otkazano</Badge>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Kartica (Card)</h2>
        <Card>
          <CardHeader>
            <CardTitle>Sto broj 5</CardTitle>
            <CardDescription>Račun · 3 stavke</CardDescription>
            <CardAction>
              <Badge variant="secondary">Otvoren</Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-card-foreground">
              Ukupno za naplatu: <span className="font-bold">2.450 RSD</span>
            </p>
          </CardContent>
          <CardFooter className="justify-end gap-2">
            <Button variant="outline" size="sm">
              Otkaži
            </Button>
            <Button size="sm">Plati</Button>
          </CardFooter>
        </Card>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Dijalog (Dialog)</h2>
        <Dialog>
          <DialogTrigger render={<Button variant="secondary" />}>
            Otvori potvrdu plaćanja
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Plaćanje uspešno</DialogTitle>
              <DialogDescription>
                Vaš račun za sto broj 5 je izmiren preko IPS-a.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button />}>U redu</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </section>
    </main>
  );
}
