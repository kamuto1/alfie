import { AdminApp } from "@/components/admin-app";
import { isSupabaseConfigured } from "@/lib/supabase-admin";

export const metadata = {
  title: "Studio admin — Pix by Craft",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  if (process.env.VERCEL && !isSupabaseConfigured()) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background-full px-5 py-16 text-text-primary">
        <section className="max-w-xl rounded-3xl border border-border-button-default bg-background-primary-default p-8 text-center sm:p-12">
          <p className="text-caption-1-semibold text-accent-700">Pix by Craft</p>
          <h1 className="mt-4 font-editorial text-display-3-regular">Finish connecting the studio backend.</h1>
          <p className="mt-4 text-body-regular leading-relaxed text-text-secondary">
            Add the Supabase URL and server key to the Vercel project, then redeploy to enable gallery and package editing.
          </p>
          <a href="/" className="mt-7 inline-flex text-body-medium text-accent-700 underline">Return to the portfolio</a>
        </section>
      </main>
    );
  }

  return <AdminApp />;
}
