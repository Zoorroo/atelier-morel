import type { Metadata } from "next";
import Link from "next/link";
import { login, logout } from "@/app/admin/actions";
import { SiteFrame } from "@/components/site-frame";
import { expectedAdminPassword, isAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { labelFor, budgets, projectTypes } from "@/lib/leads/options";
import { getLeadStore } from "@/lib/leads/store";

export const metadata: Metadata = {
  title: "Demandes",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string; filtre?: string }>;
}) {
  const { erreur, filtre } = await searchParams;
  const signedIn = await isAdmin();

  if (!signedIn) {
    const demoPassword = expectedAdminPassword() === "morel-demo";
    return (
      <SiteFrame>
        <section className="mx-auto max-w-md px-5 py-16">
          <h1 className="font-serif text-4xl font-light">Demandes</h1>
          <p className="mt-4 text-sm leading-6 text-muted">
            Page réservée à l’atelier. Elle liste les demandes qualifiées par le formulaire.
          </p>
          {demoPassword ? (
            <p className="mt-4 text-sm leading-6">
              Mode démonstration. Mot de passe : <code className="font-medium">morel-demo</code>
            </p>
          ) : null}
          <form action={login} className="mt-8 space-y-4">
            <label className="block text-sm" htmlFor="password">
              Mot de passe
            </label>
            <input id="password" name="password" type="password" required autoComplete="current-password" className="min-h-11 w-full border border-line bg-white px-3" />
            {erreur === "1" ? (
              <p role="alert" className="text-sm text-accent-text">
                Mot de passe incorrect.
              </p>
            ) : null}
            <button type="submit" className="inline-flex min-h-11 items-center bg-ink px-5 text-[13px] text-bg">
              Entrer
            </button>
          </form>
        </section>
      </SiteFrame>
    );
  }

  const leads = await getLeadStore().list();
  const showAll = filtre === "toutes";
  const visible = showAll ? leads : leads.filter((lead) => lead.qualified);
  const hidden = leads.length - leads.filter((lead) => lead.qualified).length;

  return (
    <SiteFrame>
      <section className="px-5 pt-6 pb-16 md:px-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-5xl font-light">Demandes</h1>
            <p className="mt-3 text-sm text-muted">
              {showAll ? "Toutes les demandes reçues." : "Demandes qualifiées, les seules que l’atelier reprend."}
            </p>
          </div>
          <form action={logout}>
            <button type="submit" className="min-h-11 text-sm text-muted underline-offset-4 hover:underline">
              Fermer la session
            </button>
          </form>
        </div>
        <p className="mt-6 text-sm">
          {showAll ? (
            <Link href="/admin" className="text-accent-text">
              Voir seulement les demandes qualifiées
            </Link>
          ) : (
            <Link href="/admin?filtre=toutes" className="text-accent-text">
              Voir aussi les demandes hors cible ({hidden})
            </Link>
          )}
        </p>
        {visible.length === 0 ? (
          <p className="mt-10 max-w-md text-base leading-7 text-body">
            Aucune demande à afficher. Le formulaire « Parler de votre projet » en crée une.
          </p>
        ) : (
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <caption className="sr-only">Demandes reçues par le formulaire</caption>
              <thead className="text-[11px] uppercase tracking-[0.12em] text-muted">
                <tr>
                  <th scope="col" className="border-b border-line py-3 pr-4 font-medium">Date</th>
                  <th scope="col" className="border-b border-line py-3 pr-4 font-medium">Nom</th>
                  <th scope="col" className="border-b border-line py-3 pr-4 font-medium">Type</th>
                  <th scope="col" className="border-b border-line py-3 pr-4 font-medium">Budget</th>
                  <th scope="col" className="border-b border-line py-3 pr-4 font-medium">Lieu</th>
                  <th scope="col" className="border-b border-line py-3 font-medium">Score</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((lead) => (
                  <tr key={lead.id} className="align-top">
                    <td className="border-b border-line py-4 pr-4 whitespace-nowrap">{formatDateTime(lead.createdAt)}</td>
                    <td className="border-b border-line py-4 pr-4">
                      {lead.name}
                      <span className="mt-1 block text-muted">{lead.email}</span>
                    </td>
                    <td className="border-b border-line py-4 pr-4">{labelFor(projectTypes, lead.projectType)}</td>
                    <td className="border-b border-line py-4 pr-4">{labelFor(budgets, lead.budget)}</td>
                    <td className="border-b border-line py-4 pr-4">{lead.location}</td>
                    <td className="border-b border-line py-4">
                      <details>
                        <summary className="cursor-pointer">
                          {lead.score}
                          <span className="ml-2 text-muted">{lead.qualified ? "qualifiée" : "hors cible"}</span>
                        </summary>
                        <ul className="mt-2 max-w-xs space-y-1 text-[13px] text-muted">
                          {lead.reasons.map((reason) => (
                            <li key={reason}>{reason}</li>
                          ))}
                        </ul>
                      </details>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </SiteFrame>
  );
}
