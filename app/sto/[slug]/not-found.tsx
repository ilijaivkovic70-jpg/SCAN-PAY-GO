import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function StoNijePronadjen() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-8">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Sto ne postoji</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Ovaj sto ne postoji. Proverite QR kod ili se obratite osoblju.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
