import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DodajStavkuForma } from "./dodaj-stavku-forma";
import { ukloniStavku, zatvoriSto } from "./actions";

type StavkaRacuna = {
  id: string;
  quantity: number;
  price_at_time: number;
  menu_items: { name: string } | null;
};

function formatujDinare(iznos: number): string {
  return `${iznos.toFixed(2)} RSD`;
}

export default async function KonobarStoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: sto, error: greskaSto } = await supabase
    .from("tables")
    .select("id, slug, label, status")
    .eq("slug", slug)
    .single();

  if (greskaSto || !sto) {
    notFound();
  }

  const { data: stavke } = await supabase
    .from("bill_items")
    .select("id, quantity, price_at_time, menu_items(name)")
    .eq("table_id", sto.id)
    .order("created_at");

  const { data: meni } = await supabase
    .from("menu_items")
    .select("id, name, price")
    .eq("active", true)
    .order("name");

  const stavkeRacuna = (stavke ?? []) as unknown as StavkaRacuna[];
  const stavkeMenija = meni ?? [];
  const ukupno = stavkeRacuna.reduce(
    (zbir, stavka) => zbir + stavka.price_at_time * stavka.quantity,
    0
  );

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-8">
      <header>
        <h1 className="text-2xl font-bold">{sto.label}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Unos stavki računa
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Trenutni račun</CardTitle>
        </CardHeader>

        {stavkeRacuna.length === 0 ? (
          <CardContent>
            <p className="text-muted-foreground">
              Račun je prazan. Dodaj prvu stavku ispod.
            </p>
          </CardContent>
        ) : (
          <>
            <CardContent className="flex flex-col divide-y">
              {stavkeRacuna.map((stavka) => (
                <div
                  key={stavka.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0"
                >
                  <div>
                    <p className="font-medium">
                      {stavka.menu_items?.name ?? "Nepoznata stavka"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {stavka.quantity} × {formatujDinare(stavka.price_at_time)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="font-semibold">
                      {formatujDinare(stavka.price_at_time * stavka.quantity)}
                    </p>
                    <form action={ukloniStavku}>
                      <input type="hidden" name="stavkaId" value={stavka.id} />
                      <input type="hidden" name="slug" value={sto.slug} />
                      <Button type="submit" variant="ghost" size="sm">
                        Ukloni
                      </Button>
                    </form>
                  </div>
                </div>
              ))}
            </CardContent>
            <CardFooter className="justify-between text-lg font-bold">
              <span>Ukupno</span>
              <span>{formatujDinare(ukupno)}</span>
            </CardFooter>
          </>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dodaj stavku</CardTitle>
        </CardHeader>
        <CardContent>
          <DodajStavkuForma
            tableId={sto.id}
            slug={sto.slug}
            stavkeMenija={stavkeMenija}
          />
        </CardContent>
      </Card>

      <form action={zatvoriSto}>
        <input type="hidden" name="tableId" value={sto.id} />
        <input type="hidden" name="slug" value={sto.slug} />
        <Button
          type="submit"
          variant="outline"
          className="h-12 w-full text-base font-semibold"
        >
          Zatvori / resetuj sto
        </Button>
      </form>
    </main>
  );
}
