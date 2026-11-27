import Image from "next/image";
import Link from "next/link";
import { STORE_CATALOG } from "@/lib/store/catalog";
import { ReferralTutorial } from "@/components/referral/ReferralTutorial";
import { serviceGroups } from "@/lib/referral/catalogue";

const conditions = [
  ["Access and consent", "Use an active partner account. Sign in with your registered Google account or the password set through your invitation. During Google onboarding, confirm your name, phone and company and review the consent for your contact details and profile photo. Your portal shows your own referrals and payout history."],
  ["Customer details and duplicates", "Include the customer’s name, phone and valid email. Choose a catalogue item or give a custom project a title and scope. A matching phone or email flags a possible duplicate for review. The administrator can mark a confirmed duplicate or cancel a submission."],
  ["Quotes and commission limits", "Enter a positive INR quote. Propose a fixed amount from zero up to the quote, or a percentage from 0% to 100%. Use up to two decimal places. The preview uses your proposal. The administrator sets the final quote and commission."],
  ["Review and revisions", "New submissions enter Pending Review. Open the referral to read the decision and review notes. You can edit the proposed quote, commission value and pricing notes in Draft, Pending Review or Changes Requested. Approval locks the proposal. The team can reject a submission or track an approved deal through contact, qualification, proposal and negotiation to a won, lost or cancelled outcome."],
  ["How earnings accrue", "Commission accrues on a won deal with approved terms when an administrator verifies a qualifying customer payment. A percentage applies to verified receipts. A fixed commission accrues in proportion to the approved quote collected, up to the approved fixed amount. Receiving half the approved quote earns half the approved fixed commission."],
  ["Payouts and remaining balances", "Only an administrator records a payout against eligible unpaid earnings. Held balances are excluded. A payout may cover part or all of your eligible balance. Partner-wide payouts settle the oldest eligible referrals first. Check amounts, dates and references in Commissions & Payouts. Update payment details in Profile & Bank."],
];

function ServiceRow({publicView, id, className, children}: React.PropsWithChildren<{publicView: boolean; id: string; className: string}>) {
  return publicView ? <div className="p-5">{children}</div> : <Link className={className} href={"/partner/referrals/new?service=" + id}>{children}</Link>;
}

export function PartnerGuideContent({ publicView = false }: { publicView?: boolean }) {
  return <>
        <section id="services" className="scroll-mt-36 space-y-4">
          <h2 className="text-2xl font-semibold">Software & web services</h2>
          <p>{publicView ? "Explore the services you can introduce to NOXSOV." : "Select a service to start a referral with that item filled in."}</p>
          <div className="grid gap-4 lg:grid-cols-3">
            {serviceGroups.map(group => (
              <article key={group.name} className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900">
                <h3 className="bg-[#102f48] px-5 py-4 text-lg font-semibold text-white">{group.name}</h3>
                <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                  {group.items.map(item => (
                    <li key={item.id}>
                      <ServiceRow publicView={publicView} id={item.id} className="block p-5 transition-colors hover:bg-cyan-50 focus-visible:outline-inset dark:hover:bg-slate-800">
                        <span className="font-semibold text-cyan-800 dark:text-cyan-300">{item.name}</span>
                        <span className="mt-2 block leading-relaxed">{item.shortDescription}</span>
                      </ServiceRow>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <h3 className="mt-8 text-xl font-semibold">Software products</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{STORE_CATALOG.map(product => (
            <Link key={product.id} href={publicView ? "/products/" + (product.slug === "campus-erp" ? "college-k12-erp" : product.slug) : "/partner/referrals/new?service=" + product.id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900">
              <Image src={product.image} alt="" width={440} height={200} className="h-36 w-full object-cover object-top" />
              <div className="p-5"><p className="text-sm">{product.categoryName} · {product.status}</p><h4 className="mt-1 font-semibold group-hover:underline">{product.name}</h4></div>
            </Link>
          ))}</div>
          <details className="rounded-xl border border-slate-300 p-4 dark:border-white/20">
            <summary className="cursor-pointer font-medium">View the original two-page brochure</summary>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {[["overview", "Business overview & contact details"], ["services", "Software & web services"]].map(([file, label]) => (
                <a href={`/images/partner-catalogue-${file}.png`} key={file} className="space-y-2 font-medium underline underline-offset-4">
                  <Image src={`/images/partner-catalogue-${file}.png`} width={1754} height={1241} sizes="(min-width: 640px) 50vw, 100vw" alt="" className="rounded-lg" />
                  <span className="block">Open full size · {label}</span>
                </a>
              ))}
            </div>
          </details>
        </section>
        <section id="tutorial" className="scroll-mt-36 space-y-4">
          <h2 className="text-2xl font-semibold">Your first referral, step by step</h2>
          <ReferralTutorial publicView={publicView} />
        </section>
        <section id="conditions" className="scroll-mt-36 space-y-4">
          <h2 className="text-2xl font-semibold">Partner conditions</h2>
          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5 dark:divide-white/10 dark:border-white/10 dark:bg-slate-900">
            {conditions.map(([title, body]) => (
              <details open={publicView || undefined} key={title} className="py-4">
                <summary className="cursor-pointer font-semibold">{title}</summary>
                <p className="mt-3 max-w-3xl leading-relaxed">{body}</p>
              </details>
            ))}
          </div>
          <div className="flex flex-wrap gap-5 text-sm underline underline-offset-4">
            <Link href="/terms">Terms of Service</Link><Link href="/privacy">Privacy Policy</Link><Link href="/contact">Contact NOXSOV</Link>
          </div>
        </section>
  </>;
}

