import { AdminApp } from "@/components/admin-app";

export const metadata = {
  title: "Studio admin — Alfie Studio",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  if (process.env.VERCEL) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background-full px-5 py-16 text-text-primary">
        <section className="max-w-xl rounded-3xl border border-border-button-default bg-background-primary-default p-8 text-center sm:p-12">
          <p className="text-caption-1-semibold text-accent-700">Alfie Studio</p>
          <h1 className="mt-4 font-editorial text-display-3-regular">Studio admin is offline here.</h1>
          <p className="mt-4 text-body-regular leading-relaxed text-text-secondary">
            This Vercel site runs as a read-only portfolio. Gallery edits and image uploads need persistent storage, which is not connected yet.
          </p>
          <a href="/" className="mt-7 inline-flex text-body-medium text-accent-700 underline">Return to the portfolio</a>
        </section>
      </main>
    );
  }

  return <AdminApp />;
}
