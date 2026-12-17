import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowRight, Boxes, Factory, PackageCheck, Truck } from "lucide-react";
import { toast } from "sonner";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable-client";

const TITLE = "GOWTHAM ENTERPRISES — Paper reel stock";
const DESCRIPTION =
  "Track every paper reel from arrival to production, packing and delivery at the GOWTHAM ENTERPRISES paper cup factory.";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { error?: string; error_description?: string } => {
    const error = s["error"];
    const description = s["error_description"];
    return {
      ...(typeof error === "string" ? { error } : {}),
      ...(typeof description === "string" ? { error_description: description } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const STEPS = [
  { icon: Boxes, title: "Reel arrives", text: "Reel no, size, weight, cm and paper company go into stock." },
  { icon: Factory, title: "Production", text: "Type the reel no, add die no and ml size, and start." },
  { icon: PackageCheck, title: "Packing", text: "Bundles and wastage per ml size, checked against reel weight." },
  { icon: Truck, title: "Delivery", text: "The owner records delivered bundles and sees what is left." },
];

function Letters({ text, offset = 0 }: { text: string; offset?: number }) {
  return (
    <span aria-hidden="true" className="inline-block whitespace-nowrap [perspective:600px]">
      {[...text].map((ch, i) => (
        <span key={i} className="letter-in" style={{ "--i": i + offset } as React.CSSProperties}>
          {ch}
        </span>
      ))}
    </span>
  );
}

function Index() {
  const search = Route.useSearch();
  const router = useRouter();
  const navigate = useNavigate();
  const { data: session } = lovable.auth.useSession();

  const start = (kind: "in" | "up") => {
    const options = { callbackURL: "/production", errorCallbackURL: "/", locale: "en" };
    const pending = kind === "in" ? lovable.auth.signIn(options) : lovable.auth.signUp(options);
    void pending.then(async ({ error }) => {
      if (error) {
        toast.error("Sign-in did not complete. Please try again.");
        return;
      }
      await router.invalidate();
      await navigate({ to: "/production" });
    });
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Opening shot: two curtains part like a film title card. */}
      <div aria-hidden="true" className="curtain-top pointer-events-none fixed inset-x-0 top-0 z-50 h-1/2 bg-foreground" />
      <div aria-hidden="true" className="curtain-bottom pointer-events-none fixed inset-x-0 bottom-0 z-50 h-1/2 bg-foreground" />

      <svg
        aria-hidden="true"
        viewBox="0 0 600 600"
        className="pointer-events-none absolute -right-40 -top-40 size-[640px] text-primary/25 sm:-right-24 sm:size-[820px]"
      >
        <g className="reel-spin" fill="none" stroke="currentColor">
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx="300" cy="300" r={60 + i * 17} strokeWidth={i % 3 === 0 ? 3 : 1} strokeDasharray={i % 2 ? "6 10" : "none"} />
          ))}
          <path d="M300 20v560M20 300h560" strokeWidth="1" />
        </g>
        <circle cx="300" cy="300" r="44" fill="currentColor" />
      </svg>

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
        <p className="font-display min-w-0 truncate text-xl font-extrabold uppercase tracking-widest">
          Gowtham <span className="text-primary">Enterprises</span>
        </p>
        <ThemeToggle />
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-20 pt-10 sm:pt-20">
        <p className="rise-in text-xs font-semibold uppercase tracking-[0.3em] text-primary" style={{ "--i": 12 } as React.CSSProperties}>
          Paper cup raw material factory
        </p>
        <h1 className="font-display mt-4 text-[15vw] font-black uppercase leading-[0.85] sm:text-8xl lg:text-9xl">
          <span className="sr-only">Every reel, accounted for.</span>
          <Letters text="Every reel," />
          <br />
          <span className="bg-gradient-primary bg-clip-text text-transparent">
            <Letters text="accounted for." offset={11} />
          </span>
        </h1>
        <p className="rise-in mt-6 max-w-xl text-base text-muted-foreground sm:text-lg" style={{ "--i": 24 } as React.CSSProperties}>
          Stock in, production, packing and delivery for the whole floor — live for every worker, with the full stock
          visible only to the owner.
        </p>

        <div className="rise-in mt-8 flex flex-wrap items-center gap-3" style={{ "--i": 27 } as React.CSSProperties}>
          {session ? (
            <Button asChild size="lg" className="bg-gradient-primary shadow-elegant h-12 rounded-full px-8 text-base">
              <Link to="/production">
                Open the app <ArrowRight />
              </Link>
            </Button>
          ) : (
            <>
              <Button size="lg" onClick={() => start("in")} className="bg-gradient-primary shadow-elegant h-12 rounded-full px-8 text-base">
                Sign in <ArrowRight />
              </Button>
              <Button size="lg" variant="outline" onClick={() => start("up")} className="h-12 rounded-full px-8 text-base">
                Create account
              </Button>
            </>
          )}
        </div>

        {search.error ? (
          <div role="alert" className="mt-6 max-w-xl rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
            <p className="font-semibold text-destructive">Sign-in did not complete.</p>
            <p className="mt-1 text-muted-foreground">
              {search.error_description ?? "Please try again. If it keeps happening, ask the owner for access."}
            </p>
            <Button size="sm" className="mt-3" onClick={() => start("in")}>
              Try signing in again
            </Button>
          </div>
        ) : null}

        <ol className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="rise-in lift rounded-2xl border bg-card/80 p-5 backdrop-blur-sm"
              style={{ "--i": 30 + i * 2 } as React.CSSProperties}
            >
              <div className="flex items-center justify-between">
                <step.icon className="size-6 text-primary" />
                <span className="font-display text-3xl font-black text-muted-foreground/40">0{i + 1}</span>
              </div>
              <h2 className="font-display mt-4 text-2xl font-bold uppercase">{step.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}
