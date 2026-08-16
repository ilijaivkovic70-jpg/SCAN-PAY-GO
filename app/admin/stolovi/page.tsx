import { createClient } from "@/lib/supabase/server";
import { generisiQrDataUrl, urlStola } from "@/lib/qr";
import { PreuzmiQrDugme } from "@/components/preuzmi-qr-dugme";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function AdminStoloviPage() {
  const supabase = await createClient();
  const { data: stolovi } = await supabase
    .from("tables")
    .select("id, slug, label, status")
    .order("label");

  const stoloviSaQr = await Promise.all(
    (stolovi ?? []).map(async (sto) => ({
      ...sto,
      qrDataUrl: await generisiQrDataUrl(sto.slug),
    }))
  );

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-10">
      <header>
        <h1 className="text-2xl font-bold">Stolovi</h1>
        <p className="mt-1 text-muted-foreground">
          QR kodovi za štampu — svaki vodi na stranicu odgovarajućeg stola.
        </p>
      </header>

      {stoloviSaQr.length === 0 ? (
        <p className="text-muted-foreground">
          Nema unetih stolova. Pokreni seed migraciju (0003_seed_tables.sql).
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stoloviSaQr.map((sto) => (
            <Card key={sto.id}>
              <CardHeader>
                <CardTitle>{sto.label}</CardTitle>
                <CardDescription>{urlStola(sto.slug)}</CardDescription>
                <CardAction>
                  <Badge variant={sto.status === "placeno" ? "secondary" : "outline"}>
                    {sto.status === "placeno" ? "Plaćeno" : "Aktivan"}
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardContent>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sto.qrDataUrl}
                  alt={`QR kod za ${sto.label}`}
                  className="mx-auto h-40 w-40 rounded-lg border border-black/10"
                />
              </CardContent>
              <CardFooter className="justify-end">
                <PreuzmiQrDugme dataUrl={sto.qrDataUrl} slug={sto.slug} />
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
