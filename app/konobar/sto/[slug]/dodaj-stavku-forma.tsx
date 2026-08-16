"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { dodajStavku } from "./actions";

type StavkaMenija = {
  id: string;
  name: string;
  price: number;
};

export function DodajStavkuForma({
  tableId,
  slug,
  stavkeMenija,
}: {
  tableId: string;
  slug: string;
  stavkeMenija: StavkaMenija[];
}) {
  if (stavkeMenija.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nema aktivnih stavki u meniju. Dodaj ih pre unosa računa.
      </p>
    );
  }

  return (
    <form
      action={dodajStavku}
      className="flex flex-col gap-3 sm:flex-row sm:items-end"
    >
      <input type="hidden" name="tableId" value={tableId} />
      <input type="hidden" name="slug" value={slug} />

      <div className="flex flex-1 flex-col gap-1">
        <Label htmlFor="menuItemId">Stavka</Label>
        <Select name="menuItemId" defaultValue={stavkeMenija[0]?.id}>
          <SelectTrigger id="menuItemId" className="w-full">
            <SelectValue placeholder="Izaberi stavku">
              {(vrednost: string) =>
                stavkeMenija.find((stavka) => stavka.id === vrednost)?.name ??
                "Izaberi stavku"
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {stavkeMenija.map((stavka) => (
              <SelectItem key={stavka.id} value={stavka.id}>
                {stavka.name} — {stavka.price.toFixed(2)} RSD
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1">
        <Label htmlFor="kolicina">Količina</Label>
        <Input
          id="kolicina"
          name="kolicina"
          type="number"
          min={1}
          defaultValue={1}
          className="sm:w-20"
        />
      </div>

      <Button type="submit" className="h-8">
        Dodaj
      </Button>
    </form>
  );
}
