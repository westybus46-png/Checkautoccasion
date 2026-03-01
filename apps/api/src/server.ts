import Fastify from "fastify";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import { z } from "zod";
import { config } from "./config.js";
import { buildReport, decodeVin } from "./reporting.js";
import { requireAuth } from "./auth.js";
import { supabase } from "./supabase.js";

const server = Fastify({ logger: true });

await server.register(cors, { origin: config.corsOrigin });
await server.register(rateLimit, {
  max: 100,
  timeWindow: "1 minute",
  keyGenerator: (request) => `${request.ip}:${request.headers["x-user-id"] ?? "anon"}`
});

const vinSchema = z.string().length(17).regex(/^[A-HJ-NPR-Z0-9]+$/i);
const reportSchema = z.object({
  vin: z.string().optional(),
  make: z.string().optional(),
  model: z.string().optional(),
  year: z.coerce.number().int().min(1950).max(new Date().getFullYear() + 1).optional(),
  device_id: z.string().min(3).optional()
});

async function getEntitlement(userId: string) {
  const { data } = await supabase.from("entitlements").select("premium_active,premium_until,pack_credits").eq("user_id", userId).maybeSingle();
  return data ?? { premium_active: false, premium_until: null, pack_credits: 0 };
}

async function enforceQuotaOrCredits(key: string, isPremium: boolean, usePackCredit: boolean) {
  if (isPremium) return { allowed: true, remaining: null };
  if (usePackCredit) {
    return { allowed: true, remaining: null };
  }

  const now = new Date();
  const windowStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const { data } = await supabase
    .from("usage_quota")
    .select("used_count,window_start")
    .eq("user_or_device_key", key)
    .gte("window_start", windowStart)
    .order("window_start", { ascending: false })
    .limit(1)
    .maybeSingle();

  const used = data?.used_count ?? 0;
  if (used >= 3) return { allowed: false, remaining: 0 };

  await supabase.from("usage_quota").upsert({
    user_or_device_key: key,
    window_start: now.toISOString(),
    used_count: used + 1,
    updated_at: now.toISOString()
  });

  return { allowed: true, remaining: 3 - (used + 1) };
}

server.get("/health", async () => ({ ok: true, service: "checkautoccasion-api" }));

server.get("/decode-vin", async (request, reply) => {
  const q = z.object({ vin: vinSchema }).safeParse(request.query);
  if (!q.success) return reply.code(400).send({ error: q.error.flatten() });
  const decoded = await decodeVin(q.data.vin);
  return decoded;
});

server.get("/report", async (request, reply) => {
  const parsed = reportSchema.safeParse(request.query);
  if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
  const query = parsed.data;

  if (!query.vin && !(query.make && query.model && query.year)) {
    return reply.code(400).send({ error: "vin ou make/model/year requis" });
  }

  const user = await requireAuth(request, reply);
  const key = user?.id ?? `${query.device_id ?? "unknown-device"}:${request.ip}`;

  const entitlement = user ? await getEntitlement(user.id) : { premium_active: false, pack_credits: 0 };
  const hasPremium = Boolean(entitlement.premium_active);
  const hasPackCredits = (entitlement.pack_credits ?? 0) > 0;

  const quota = await enforceQuotaOrCredits(key, hasPremium, hasPackCredits);
  if (!quota.allowed) return reply.code(402).send({ error: "Quota gratuit atteint", remaining: 0 });

  const report = await buildReport({ vin: query.vin, make: query.make, model: query.model, year: query.year });

  await supabase.from("reports").upsert({
    vehicle_key: report.vehicle.vehicle_key,
    report_json: report,
    created_at: new Date().toISOString()
  });

  if (!hasPremium && hasPackCredits && user) {
    await supabase.from("entitlements").update({ pack_credits: Math.max(0, (entitlement.pack_credits ?? 0) - 1) }).eq("user_id", user.id);
  }

  return {
    ...report,
    monetization: {
      premium_active: hasPremium,
      pack_credits: entitlement.pack_credits ?? 0,
      free_remaining: quota.remaining,
      show_ads: !hasPremium
    }
  };
});

server.post("/favorites", async (request, reply) => {
  const user = await requireAuth(request, reply);
  if (!user) return;
  const body = z.object({ vehicle_key: z.string().min(3) }).safeParse(request.body);
  if (!body.success) return reply.code(400).send({ error: body.error.flatten() });

  await supabase.from("favorites").insert({ user_id: user.id, vehicle_key: body.data.vehicle_key });
  return { ok: true };
});

server.get("/favorites", async (request, reply) => {
  const user = await requireAuth(request, reply);
  if (!user) return;
  const { data, error } = await supabase.from("favorites").select("id,vehicle_key,created_at").eq("user_id", user.id).order("created_at", { ascending: false });
  if (error) return reply.code(400).send({ error: error.message });
  return { items: data };
});

async function requireSubscriber(request: Parameters<typeof requireAuth>[0], reply: Parameters<typeof requireAuth>[1]) {
  const user = await requireAuth(request, reply);
  if (!user) return null;
  const entitlement = await getEntitlement(user.id);
  if (!entitlement.premium_active) {
    reply.code(403).send({ error: "Abonnement premium requis" });
    return null;
  }
  return user;
}

const commentSchema = z.object({
  vehicle_key: z.string().min(3),
  km: z.number().int().min(0).max(2_000_000),
  issue_type: z.string().min(2).max(80),
  cost: z.number().int().min(0).max(10_000_000).nullable().optional(),
  body: z.string().min(3).max(400),
  focused_at: z.string().datetime().optional()
});

function rejectSuspiciousPaste(focusedAt: string | undefined, bodyLength: number) {
  if (!focusedAt) return false;
  const deltaMs = Date.now() - new Date(focusedAt).getTime();
  return deltaMs < 2000 && bodyLength > 120;
}

server.get("/comments", async (request, reply) => {
  const user = await requireSubscriber(request, reply);
  if (!user) return;
  const q = z.object({ vehicle_key: z.string().min(3) }).safeParse(request.query);
  if (!q.success) return reply.code(400).send({ error: q.error.flatten() });
  const { data, error } = await supabase.from("comments").select("id,user_id,vehicle_key,km,issue_type,cost,body,created_at,updated_at").eq("vehicle_key", q.data.vehicle_key).order("updated_at", { ascending: false });
  if (error) return reply.code(400).send({ error: error.message });
  return { items: data };
});

server.post("/comments", async (request, reply) => {
  const user = await requireSubscriber(request, reply);
  if (!user) return;
  const body = commentSchema.safeParse(request.body);
  if (!body.success) return reply.code(400).send({ error: body.error.flatten() });
  if (rejectSuspiciousPaste(body.data.focused_at, body.data.body.length)) {
    return reply.code(400).send({ error: "Soumission suspecte (collage détecté)" });
  }

  const { error } = await supabase.from("comments").upsert({
    user_id: user.id,
    vehicle_key: body.data.vehicle_key,
    km: body.data.km,
    issue_type: body.data.issue_type,
    cost: body.data.cost ?? null,
    body: body.data.body,
    updated_at: new Date().toISOString()
  });
  if (error) return reply.code(400).send({ error: error.message });
  return { ok: true };
});

server.patch("/comments/:id", async (request, reply) => {
  const user = await requireSubscriber(request, reply);
  if (!user) return;
  const params = z.object({ id: z.string().uuid() }).safeParse(request.params);
  const body = commentSchema.partial().safeParse(request.body);
  if (!params.success || !body.success) {
    return reply.code(400).send({ error: "Requête invalide" });
  }

  const { error } = await supabase
    .from("comments")
    .update({ ...body.data, updated_at: new Date().toISOString() })
    .eq("id", params.data.id)
    .eq("user_id", user.id);
  if (error) return reply.code(400).send({ error: error.message });
  return { ok: true };
});

server.post("/comment-reports", async (request, reply) => {
  const user = await requireSubscriber(request, reply);
  if (!user) return;
  const body = z.object({ comment_id: z.string().uuid(), reason: z.string().min(3).max(200) }).safeParse(request.body);
  if (!body.success) return reply.code(400).send({ error: body.error.flatten() });
  const { error } = await supabase.from("comment_reports").insert({
    comment_id: body.data.comment_id,
    reporter_user_id: user.id,
    reason: body.data.reason
  });
  if (error) return reply.code(400).send({ error: error.message });
  return { ok: true };
});

server.post("/entitlements/verify", async (request, reply) => {
  const user = await requireAuth(request, reply);
  if (!user) return;
  const body = z.object({
    platform: z.enum(["ios", "android"]),
    productId: z.string().min(3),
    receipt: z.string().min(10)
  }).safeParse(request.body);
  if (!body.success) return reply.code(400).send({ error: body.error.flatten() });

  // MVP: placeholder verification. In production, validate receipt via App Store / Google Play APIs.
  const isSubscription = body.data.productId.includes("premium_monthly");
  const premiumUntil = isSubscription ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : null;
  const packCredits = body.data.productId.includes("pack10") ? 10 : 0;

  await supabase.from("entitlements").upsert({
    user_id: user.id,
    premium_active: isSubscription,
    premium_until: premiumUntil,
    pack_credits: packCredits
  });

  return { ok: true, premium_active: isSubscription, premium_until: premiumUntil, pack_credits: packCredits };
});

server.post("/account/delete", async (request, reply) => {
  const user = await requireAuth(request, reply);
  if (!user) return;

  await supabase.from("favorites").delete().eq("user_id", user.id);
  await supabase.from("comments").delete().eq("user_id", user.id);
  await supabase.from("entitlements").delete().eq("user_id", user.id);
  await supabase.from("account_delete_requests").insert({ user_id: user.id });

  return { ok: true, message: "Demande de suppression enregistrée" };
});

server.listen({ port: config.port, host: config.host }).catch((err) => {
  server.log.error(err);
  process.exit(1);
});
