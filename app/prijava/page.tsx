import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function prijaviSe(formData: FormData) {
  "use server";

  const email = String(formData.get("email") ?? "");
  const lozinka = String(formData.get("lozinka") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password: lozinka,
  });

  if (error) {
    redirect(`/prijava?greska=${encodeURIComponent(error.message)}`);
  }

  redirect("/konobar");
}

export default async function PrijavaPage({
  searchParams,
}: {
  searchParams: Promise<{ greska?: string }>;
}) {
  const { greska } = await searchParams;

  return (
    <div className="flex flex-1 items-center justify-center bg-[#0B1220] px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-md">
        <h1 className="text-2xl font-bold text-[#0B1220]">Prijava</h1>
        <p className="mt-1 text-sm text-slate-500">
          Pristup za konobare i administratore
        </p>

        <form action={prijaviSe} className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="text-sm font-medium text-[#0B1220]">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="rounded-lg border border-slate-300 px-3 py-2 text-base text-[#0B1220] outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="lozinka" className="text-sm font-medium text-[#0B1220]">
              Lozinka
            </label>
            <input
              id="lozinka"
              name="lozinka"
              type="password"
              required
              autoComplete="current-password"
              className="rounded-lg border border-slate-300 px-3 py-2 text-base text-[#0B1220] outline-none focus:border-[#2563EB]"
            />
          </div>

          {greska && (
            <p className="text-sm text-red-600">
              Prijava nije uspela. Proverite email i lozinku.
            </p>
          )}

          <button
            type="submit"
            className="mt-2 rounded-lg bg-[#2563EB] px-4 py-2 text-base font-semibold text-white transition-colors hover:bg-[#1d4fd1]"
          >
            Prijavi se
          </button>
        </form>
      </div>
    </div>
  );
}
