import type { ReactNode } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { ReelStatus } from "@/hooks/use-factory";
import { cn } from "@/lib/utils";

const STATUS: Record<ReelStatus, { label: string; className: string }> = {
  in_stock: { label: "In stock", className: "bg-status-stock/15 text-status-stock" },
  processing: { label: "Processing", className: "bg-status-processing/15 text-status-processing" },
  completed: { label: "Completed", className: "bg-status-completed/15 text-status-completed" },
  delivered: { label: "Delivered", className: "bg-status-delivered/15 text-status-delivered" },
};

export function StatusBadge({ status }: { status: ReelStatus }) {
  const s = STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        s.className,
      )}
    >
      <span className={cn("size-1.5 rounded-full bg-current", status === "processing" && "pulse-dot")} />
      {s.label}
    </span>
  );
}

export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <header className="mb-6">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">{eyebrow}</p>
      <h1 className="font-display mt-1 text-4xl font-extrabold uppercase leading-none sm:text-5xl">{title}</h1>
      {children ? <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{children}</p> : null}
    </header>
  );
}

export function Panel({ className, children, index = 0 }: { className?: string; children: ReactNode; index?: number }) {
  return (
    <section
      style={{ "--i": index } as React.CSSProperties}
      className={cn("rise-in rounded-2xl border bg-card p-4 shadow-sm sm:p-6", className)}
    >
      {children}
    </section>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: string }) {
  return (
    <div className="lift rounded-xl border bg-card p-4">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={cn("font-display mt-1 text-3xl font-extrabold", tone)}>{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rise-in rounded-2xl border border-dashed p-10 text-center">
      <p className="font-display text-2xl font-bold uppercase">{title}</p>
      {children ? <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{children}</p> : null}
    </div>
  );
}

export function LoadError({ error }: { error: unknown }) {
  return (
    <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
      Could not load this data. {error instanceof Error ? error.message : ""}
    </div>
  );
}

export function Confirm({
  trigger,
  title,
  description,
  actionLabel,
  onConfirm,
}: {
  trigger: ReactNode;
  title: string;
  description: ReactNode;
  actionLabel: string;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>{actionLabel}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function ReelFacts({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-lg bg-muted px-3 py-2">
          <dt className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{item.label}</dt>
          <dd className="mt-0.5 truncate font-mono text-sm font-bold">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
