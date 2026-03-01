import type { FastifyReply, FastifyRequest } from "fastify";
import { supabase } from "./supabase.js";

export interface AuthUser {
  id: string;
  email?: string;
}

export async function getAuthUser(request: FastifyRequest): Promise<AuthUser | null> {
  const auth = request.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return null;
  const token = auth.replace("Bearer ", "").trim();
  if (!token) return null;

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? undefined };
}

export async function requireAuth(request: FastifyRequest, reply: FastifyReply): Promise<AuthUser | null> {
  const user = await getAuthUser(request);
  if (!user) {
    reply.code(401).send({ error: "Unauthorized" });
    return null;
  }
  return user;
}
