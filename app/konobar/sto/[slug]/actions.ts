"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function osveziStranice(slug: string) {
  revalidatePath(`/konobar/sto/${slug}`);
  revalidatePath(`/sto/${slug}`);
}

export async function dodajStavku(formData: FormData) {
  const tableId = String(formData.get("tableId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const menuItemId = String(formData.get("menuItemId") ?? "");
  const kolicina = Number(formData.get("kolicina") ?? 1);

  if (!tableId || !slug || !menuItemId || !Number.isFinite(kolicina) || kolicina < 1) {
    return;
  }

  const supabase = await createClient();

  const { data: stavkaMenija } = await supabase
    .from("menu_items")
    .select("price")
    .eq("id", menuItemId)
    .single();

  if (!stavkaMenija) {
    return;
  }

  await supabase.from("bill_items").insert({
    table_id: tableId,
    menu_item_id: menuItemId,
    quantity: kolicina,
    price_at_time: stavkaMenija.price,
  });

  osveziStranice(slug);
}

export async function ukloniStavku(formData: FormData) {
  const stavkaId = String(formData.get("stavkaId") ?? "");
  const slug = String(formData.get("slug") ?? "");

  if (!stavkaId || !slug) {
    return;
  }

  const supabase = await createClient();
  await supabase.from("bill_items").delete().eq("id", stavkaId);

  osveziStranice(slug);
}

export async function zatvoriSto(formData: FormData) {
  const tableId = String(formData.get("tableId") ?? "");
  const slug = String(formData.get("slug") ?? "");

  if (!tableId || !slug) {
    return;
  }

  const supabase = await createClient();
  await supabase.from("bill_items").delete().eq("table_id", tableId);
  await supabase
    .from("tables")
    .update({ needs_attention: false })
    .eq("id", tableId);

  osveziStranice(slug);
}
