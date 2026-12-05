import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ADD_ONS, PLAN, PREMIUM_STICKERS, usd } from "@/lib/cast/plans";

export const metadata = { title: "Pricing · Color Wars Cast" };

/** The pricing plan: one subscription, plus Nitro-style add-ons. */
export default function PricingPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8">
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← All games
        </Link>
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-black">Pricing</h1>
          <p className="max-w-2xl text-muted-foreground">
            One simple plan for the live commentator, and extras to show support
            for your team. This is a preview: nothing can be bought yet.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">{PLAN.name}</CardTitle>
            <CardDescription>
              <span className="text-3xl font-black text-foreground">
                {usd(PLAN.price)}
              </span>{" "}
              per {PLAN.period}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex list-disc flex-col gap-1 pl-5">
              {PLAN.perks.map((perk) => (
                <li key={perk}>{perk}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <section aria-label="Add-ons" className="flex flex-col gap-3">
          <h2 className="text-xl font-black">Add-ons</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {ADD_ONS.map((addOn) => (
              <Card key={addOn.id}>
                <CardHeader>
                  <CardTitle>{addOn.name}</CardTitle>
                  <CardDescription>{addOn.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <span className="text-2xl font-black">
                    {usd(addOn.price)}
                  </span>{" "}
                  <span className="text-muted-foreground">
                    per {addOn.unit}
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            The premium stickers:{" "}
            {PREMIUM_STICKERS.map((s) => s.label).join(", ")}.
          </p>
        </section>
      </main>
    </>
  );
}
