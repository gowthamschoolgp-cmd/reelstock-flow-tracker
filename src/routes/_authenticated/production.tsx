import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { EmptyState, LoadError, PageHeader, Panel, ReelFacts, StatusBadge } from "@/components/factory-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useActiveReels, useCompleteProduction, useLookupReel, useStartProduction } from "@/hooks/use-factory";
import { formatKg } from "@/lib/packing";

export const Route = createFileRoute("/_authenticated/production")({
  head: () => ({
    meta: [
      { title: "Production — GOWTHAM ENTERPRISES" },
      { name: "description", content: "Start and complete production on a paper reel by its reel number." },
      { property: "og:title", content: "Production — GOWTHAM ENTERPRISES" },
      { property: "og:description", content: "Start and complete production on a paper reel by its reel number." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Production,
});

const ML_PRESETS = [50, 100, 150, 200, 250];

function Production() {
  const [typed, setTyped] = useState("");
  const [reelNo, setReelNo] = useState("");
  const [dieNo, setDieNo] = useState("");
  const [ml, setMl] = useState("");

  // Details are fetched by themselves shortly after the worker stops typing.
  useEffect(() => {
    const id = setTimeout(() => setReelNo(typed.trim().toUpperCase()), 400);
    return () => clearTimeout(id);
  }, [typed]);

  const lookup = useLookupReel(reelNo);
  const active = useActiveReels();
  const start = useStartProduction();
  const complete = useCompleteProduction();
  const reel = lookup.data;
  const processing = (active.data ?? []).filter((r) => r.status === "processing");

  const begin = (e: React.FormEvent) => {
    e.preventDefault();
    const mlSize = Number(ml);
    if (!dieNo.trim()) return toast.error("Enter the die number.");
    if (!Number.isInteger(mlSize) || mlSize <= 0) return toast.error("Enter the ml size, for example 50 or 200.");
    start.mutate(
      { reel_no: reelNo, die_no: dieNo.trim(), ml_size: mlSize },
      {
        onSuccess: () => {
          toast.success(`Reel ${reelNo} is now processing.`);
          setDieNo("");
          setMl("");
        },
        onError: (error) => toast.error(error.message),
      },
    );
  };

  const finish = (id: string, no: string) =>
    complete.mutate(id, {
      onSuccess: () => toast.success(`Reel ${no} completed and sent to packing.`),
      onError: (error) => toast.error(error.message),
    });

  return (
    <>
      <PageHeader eyebrow="Production" title="Run a reel">
        Type the reel number. Its details appear by themselves; then enter the die number and ml size to start.
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <Label htmlFor="reel_lookup">Reel no</Label>
          <div className="relative mt-1.5">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="reel_lookup"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              maxLength={50}
              autoComplete="off"
              placeholder="Type the reel number"
              className="h-12 pl-9 font-mono text-base uppercase"
            />
          </div>

          <div className="mt-5" aria-live="polite">
            {!reelNo ? (
              <p className="text-sm text-muted-foreground">Reel details will show here.</p>
            ) : lookup.isError ? (
              <LoadError error={lookup.error} />
            ) : lookup.isPending ? (
              <Skeleton className="h-28 w-full" />
            ) : !reel ? (
              <p className="rise-in rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                No reel with number {reelNo} was found in stock.
              </p>
            ) : (
              <div key={reel.id + reel.status} className="rise-in space-y-4">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  <p className="truncate font-mono text-xl font-bold">{reel.reel_no}</p>
                  <StatusBadge status={reel.status} />
                </div>
                <ReelFacts
                  items={[
                    { label: "Company", value: reel.company },
                    { label: "Size", value: reel.size },
                    { label: "Weight", value: formatKg(reel.weight_kg) },
                    { label: "CM", value: String(reel.cm) },
                    ...(reel.die_no ? [{ label: "Die no", value: reel.die_no }] : []),
                    ...(reel.ml_size ? [{ label: "ML size", value: `${reel.ml_size} ml` }] : []),
                  ]}
                />

                {reel.status === "in_stock" ? (
                  <form onSubmit={begin} className="space-y-4 border-t pt-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="die_no">Die no</Label>
                        <Input id="die_no" value={dieNo} onChange={(e) => setDieNo(e.target.value)} maxLength={50} className="mt-1.5 h-11 font-mono" placeholder="e.g. D-12" />
                      </div>
                      <div>
                        <Label htmlFor="ml">ML size</Label>
                        <Input id="ml" value={ml} onChange={(e) => setMl(e.target.value)} type="number" inputMode="numeric" min="1" step="1" className="mt-1.5 h-11" placeholder="e.g. 200" />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {ML_PRESETS.map((p) => (
                        <Button key={p} type="button" size="sm" variant={ml === String(p) ? "default" : "outline"} className="rounded-full" onClick={() => setMl(String(p))}>
                          {p} ml
                        </Button>
                      ))}
                    </div>
                    <Button type="submit" disabled={start.isPending} className="bg-gradient-primary shadow-elegant h-11 w-full">
                      {start.isPending ? "Starting…" : "Start production"}
                    </Button>
                  </form>
                ) : reel.status === "processing" ? (
                  <Button onClick={() => finish(reel.id, reel.reel_no)} disabled={complete.isPending} className="h-11 w-full">
                    <CheckCircle2 /> Mark as completed
                  </Button>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Production on this reel is completed. It is now in{" "}
                    <Link to="/packing" className="font-semibold text-primary underline-offset-4 hover:underline">
                      Packing
                    </Link>
                    .
                  </p>
                )}
              </div>
            )}
          </div>
        </Panel>

        <Panel index={1}>
          <h2 className="font-display text-2xl font-bold uppercase">In production now</h2>
          {active.isError ? (
            <div className="mt-3">
              <LoadError error={active.error} />
            </div>
          ) : active.isPending ? (
            <Skeleton className="mt-3 h-24 w-full" />
          ) : processing.length === 0 ? (
            <div className="mt-3">
              <EmptyState title="No reels running">Start a reel on the left and it shows up here for everyone.</EmptyState>
            </div>
          ) : (
            <ul className="mt-3 space-y-3">
              {processing.map((r, i) => (
                <li key={r.id} className="rise-in rounded-xl border p-3" style={{ "--i": i } as React.CSSProperties}>
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                    <p className="truncate font-mono font-bold">{r.reel_no}</p>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {r.company} · {formatKg(r.weight_kg)} · Die {r.die_no} · {r.ml_size} ml
                  </p>
                  <Button size="sm" variant="outline" className="mt-3 w-full" disabled={complete.isPending} onClick={() => finish(r.id, r.reel_no)}>
                    <CheckCircle2 /> Mark {r.reel_no} completed
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
