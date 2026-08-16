import QRCode from "qrcode";

const BAZNI_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export function urlStola(slug: string): string {
  return `${BAZNI_URL}/sto/${slug}`;
}

export async function generisiQrDataUrl(slug: string): Promise<string> {
  return QRCode.toDataURL(urlStola(slug), {
    width: 512,
    margin: 2,
  });
}
