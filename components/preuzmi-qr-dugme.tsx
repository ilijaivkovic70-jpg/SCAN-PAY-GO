"use client";

import { Button } from "@/components/ui/button";

export function PreuzmiQrDugme({
  dataUrl,
  slug,
}: {
  dataUrl: string;
  slug: string;
}) {
  return (
    <Button render={<a href={dataUrl} download={`${slug}.png`} />} size="sm">
      Preuzmi QR
    </Button>
  );
}
