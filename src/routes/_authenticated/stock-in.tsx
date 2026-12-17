import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { PageHeader, Panel } from "@/components/factory-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { COMPANIES, useAddReel, type NewReel } from "@/hooks/use-factory";
import { formatKg } from "@/lib/packing";

export const Route = createFileRoute("/_authenticated/stock-in")({
  head: () => ({
    meta: [
      { title: "Add reel — GOWTHAM ENTERPRISES" },
      { name: "description", content: "Add a newly arrived paper reel to the factory stock." },
      { property: "og:title", content: "Add reel — GOWTHAM ENTERPRISES" },
      { property: "og:description", content: "Add a newly arrived paper reel to the factory stock." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StockIn,
});

const EMPTY = { reel_no: "", size: "", weight: "", cm: "" };

function StockIn() {
  const addReel = useAddReel();
  const [form, setForm] = useState(EMPTY);
  const [company, setCompany] = useState<NewReel["company"] | "">("");
  const [added, setAdded] = useState<NewReel[]>([]);

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const weight = Number(form.weight);
    const cm = Number(form.cm);
    const reelNo = form.reel_no.trim().toUpperCase();
    if (!reelNo || reelNo.length > 50) {
      toast.error("Enter the reel number.");
      return;
    }
    if (!company) {
      toast.error("Choose the paper reel company.");
      return;
    }
    if (!form.size.trim() || form.size.trim().length > 50) {
      toast.error("Enter the size.");
      return;
    }
    if (!(weight > 0)) {
      toast.error("Enter the weight in kg.");
      return;
    }
    if (!(cm > 0)) {
      toast.error("Enter the cm.");
      return;
    }
    const reel: NewReel = { reel_no: reelNo, company, size: form.size.trim(), weight_kg: weight, cm };
    addReel.mutate(reel, {
      onSuccess: () => {
        toast.success(`Reel ${reelNo} added to stock.`);
        setAdded((list) => [reel, ...list]);
        setForm(EMPTY);
      },
      onError: (error) => toast.error(error.message),
    });
  };

  return (
    <>
      <PageHeader eyebrow="Stock in" title="Add a reel">
        When a paper reel arrives, enter its details here. It goes into stock and is ready for production.
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="reel_no">Reel no</Label>
              <Input id="reel_no" value={form.reel_no} onChange={set("reel_no")} maxLength={50} autoComplete="off" className="mt-1.5 h-11 font-mono uppercase" placeholder="e.g. R-10245" />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="company">Paper reel company</Label>
              <Select value={company} onValueChange={(v) => setCompany(v as NewReel["company"])}>
                <SelectTrigger id="company" className="mt-1.5 h-11">
                  <SelectValue placeholder="Choose company" />
                </SelectTrigger>
                <SelectContent>
                  {COMPANIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="size">Size</Label>
              <Input id="size" value={form.size} onChange={set("size")} maxLength={50} className="mt-1.5 h-11" placeholder="e.g. 210" />
            </div>
            <div>
              <Label htmlFor="weight">Weight (kg)</Label>
              <Input id="weight" value={form.weight} onChange={set("weight")} type="number" inputMode="decimal" min="0" step="0.01" className="mt-1.5 h-11" placeholder="e.g. 850" />
            </div>
            <div>
              <Label htmlFor="cm">CM</Label>
              <Input id="cm" value={form.cm} onChange={set("cm")} type="number" inputMode="decimal" min="0" step="0.01" className="mt-1.5 h-11" placeholder="e.g. 72" />
            </div>
            <div className="flex items-end">
              <Button type="submit" disabled={addReel.isPending} className="bg-gradient-primary shadow-elegant h-11 w-full">
                {addReel.isPending ? "Adding…" : "Add to stock"}
              </Button>
            </div>
          </form>
        </Panel>

        <Panel index={1}>
          <h2 className="font-display text-2xl font-bold uppercase">Added just now</h2>
          {added.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Reels you add in this visit show up here.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {added.map((r) => (
                <li key={r.reel_no} className="rise-in grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg bg-muted px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-sm font-bold">{r.reel_no}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {r.company} · size {r.size} · {r.cm} cm
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold">{formatKg(r.weight_kg)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
