import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { lovable } from "@/integrations/lovable-client";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Tables = Database["public"]["Tables"];
export type Reel = Tables["reels"]["Row"];
export type PackEntry = Tables["pack_entries"]["Row"];
export type WastageEntry = Tables["wastage_entries"]["Row"];
export type Delivery = Tables["deliveries"]["Row"];
export type ReelStatus = Database["public"]["Enums"]["reel_status"];
export type Role = "admin" | "worker";

export const COMPANIES = ["WC PRIME", "SPB PRIME", "WC FRIMA", "ITC BIO MINI"] as const;

// Everyone sees changes made by others within a few seconds.
const LIVE = 5000;

function check(error: { message: string; code?: string } | null) {
  if (!error) return;
  if (error.code === "23505") throw new Error("This reel number is already in stock.");
  if (error.code === "42501") throw new Error("You are not allowed to do this.");
  throw new Error(error.message);
}

export function useUserId(): string | null {
  const { data: session } = lovable.auth.useSession();
  return session?.user.id ?? null;
}

export function useRole() {
  const userId = useUserId();
  return useQuery({
    queryKey: ["role", userId],
    enabled: !!userId,
    refetchInterval: 15000,
    queryFn: async (): Promise<Role | null> => {
      const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", userId ?? "");
      check(error);
      const roles = (data ?? []).map((r) => r.role);
      return roles.includes("admin") ? "admin" : roles.includes("worker") ? "worker" : null;
    },
  });
}

/** Reels in production or waiting for packing. This is all a worker can list. */
export function useActiveReels() {
  const userId = useUserId();
  return useQuery({
    queryKey: ["reels", "active"],
    enabled: !!userId,
    refetchInterval: LIVE,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reels")
        .select("*")
        .in("status", ["processing", "completed"])
        .order("started_at", { ascending: false })
        .order("id");
      check(error);
      return data ?? [];
    },
  });
}

export function useLookupReel(reelNo: string) {
  const userId = useUserId();
  return useQuery({
    queryKey: ["reels", "lookup", reelNo],
    enabled: !!userId && reelNo.length > 0,
    refetchInterval: LIVE,
    queryFn: async (): Promise<Reel | null> => {
      const { data, error } = await supabase.rpc("lookup_reel", { _reel_no: reelNo });
      check(error);
      return data?.[0] ?? null;
    },
  });
}

export function useOpenPacking() {
  const userId = useUserId();
  return useQuery({
    queryKey: ["packing", "open"],
    enabled: !!userId,
    refetchInterval: LIVE,
    queryFn: async () => {
      const [packs, wastage] = await Promise.all([
        supabase.from("pack_entries").select("*").is("batch_id", null).order("created_at").order("id"),
        supabase.from("wastage_entries").select("*").is("batch_id", null).order("created_at").order("id"),
      ]);
      check(packs.error);
      check(wastage.error);
      return { packs: packs.data ?? [], wastage: wastage.data ?? [] };
    },
  });
}

export function useOpenDeliveries(enabled: boolean) {
  return useQuery({
    queryKey: ["deliveries", "open"],
    enabled,
    refetchInterval: LIVE,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("deliveries")
        .select("*")
        .is("batch_id", null)
        .order("created_at")
        .order("id");
      check(error);
      return data ?? [];
    },
  });
}

export function useDeliveredBatches(enabled: boolean) {
  return useQuery({
    queryKey: ["batches"],
    enabled,
    refetchInterval: 30000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("delivered_batches")
        .select(
          "id, ml_size, delivered_at, reels(id, reel_no, weight_kg, die_no, company), pack_entries(bundle_weight_kg, bundle_count), wastage_entries(weight_kg), deliveries(bundle_weight_kg, bundle_count)",
        )
        .order("delivered_at", { ascending: false });
      check(error);
      return data ?? [];
    },
  });
}

export function useAllReels(enabled: boolean, status: ReelStatus | null, search: string) {
  return useQuery({
    queryKey: ["reels", "all", status, search],
    enabled,
    refetchInterval: LIVE,
    queryFn: async () => {
      let q = supabase.from("reels").select("*");
      if (status) q = q.eq("status", status);
      if (search) q = q.ilike("reel_no", `%${search.replace(/[%_\\]/g, "")}%`);
      const { data, error } = await q.order("created_at", { ascending: false }).order("id").limit(500);
      check(error);
      return data ?? [];
    },
  });
}

export function useReelCounts(enabled: boolean) {
  return useQuery({
    queryKey: ["reels", "counts"],
    enabled,
    refetchInterval: LIVE,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("reel_counts");
      check(error);
      return data ?? [];
    },
  });
}

export function useTeam(enabled: boolean) {
  return useQuery({
    queryKey: ["team"],
    enabled,
    refetchInterval: 15000,
    queryFn: async () => {
      const [profiles, roles] = await Promise.all([
        supabase.from("profiles").select("user_id, display_name, email, created_at").order("created_at"),
        supabase.from("user_roles").select("user_id, role"),
      ]);
      check(profiles.error);
      check(roles.error);
      return (profiles.data ?? []).map((p) => {
        const mine = (roles.data ?? []).filter((r) => r.user_id === p.user_id).map((r) => r.role);
        const role: Role | null = mine.includes("admin") ? "admin" : mine.includes("worker") ? "worker" : null;
        return { ...p, role };
      });
    },
  });
}

/** Every change refreshes all lists, so counts and pages stay in step. */
function useAction<T>(fn: (input: T) => Promise<void>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => qc.invalidateQueries(),
  });
}

export interface NewReel {
  reel_no: string;
  company: (typeof COMPANIES)[number];
  size: string;
  weight_kg: number;
  cm: number;
}

export const useAddReel = () =>
  useAction(async (reel: NewReel) => {
    const { error } = await supabase.from("reels").insert({ ...reel, reel_no: reel.reel_no.trim().toUpperCase() });
    check(error);
  });

export const useDeleteReel = () =>
  useAction(async (id: string) => {
    const { error } = await supabase.from("reels").delete().eq("id", id);
    check(error);
  });

export const useStartProduction = () =>
  useAction(async (input: { reel_no: string; die_no: string; ml_size: number }) => {
    const { error } = await supabase.rpc("start_production", {
      _reel_no: input.reel_no,
      _die_no: input.die_no,
      _ml_size: input.ml_size,
    });
    check(error);
  });

export const useCompleteProduction = () =>
  useAction(async (reelId: string) => {
    const { error } = await supabase.rpc("complete_production", { _reel_id: reelId });
    check(error);
  });

export const useAddPackLines = () =>
  useAction(async (input: { ml_size: number; lines: { bundle_weight_kg: number; bundle_count: number }[] }) => {
    const { error } = await supabase
      .from("pack_entries")
      .insert(input.lines.map((l) => ({ ...l, ml_size: input.ml_size })));
    check(error);
  });

export const useAddWastage = () =>
  useAction(async (input: { ml_size: number; weight_kg: number }) => {
    const { error } = await supabase.from("wastage_entries").insert(input);
    check(error);
  });

export const useRemoveEntry = () =>
  useAction(async (input: { table: "pack_entries" | "wastage_entries" | "deliveries"; id: string }) => {
    const { error } = await supabase.from(input.table).delete().eq("id", input.id);
    check(error);
  });

export const useRecordDelivery = () =>
  useAction(async (input: { ml_size: number; bundle_weight_kg: number; bundle_count: number }) => {
    const { error } = await supabase.rpc("record_delivery", {
      _ml_size: input.ml_size,
      _bundle_weight_kg: input.bundle_weight_kg,
      _bundle_count: input.bundle_count,
    });
    check(error);
  });

export const useMarkDelivered = () =>
  useAction(async (mlSize: number) => {
    const { error } = await supabase.rpc("mark_ml_delivered", { _ml_size: mlSize });
    check(error);
  });

export const useSetWorker = () =>
  useAction(async (input: { user_id: string; allow: boolean }) => {
    const { error } = input.allow
      ? await supabase.from("user_roles").insert({ user_id: input.user_id, role: "worker" })
      : await supabase.from("user_roles").delete().eq("user_id", input.user_id).eq("role", "worker");
    check(error);
  });
