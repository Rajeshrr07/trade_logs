import { supabaseServer } from "@/lib/supabaseServer";
import { z } from "zod";
import argon2 from "argon2";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const signinSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = signinSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json({ message: "Invalid input" }, { status: 400 });
  }

  const { email, password } = parsed.data;

  // Fetch profile + password hash safely
  const { data: profile } = await supabaseServer
    .from("profiles")
    .select("id, email, password")
    .eq("email", email)
    .maybeSingle();

  if (!profile) {
    console.log("No user row or email mismatch");
    return Response.json({ message: "User not found" }, { status: 401 });
  }

  const isValid = await argon2.verify(profile.password, password);
  if (!isValid) {
    console.log("Argon verify failed");
    return Response.json({ message: "Wrong password" }, { status: 401 });
  }

  // Generate token
  // Generate token
  const token = globalThis.crypto.randomUUID();

  // Save cookies safely
  const cookieStore = await cookies();

  cookieStore.set("auth_token", token, {
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  cookieStore.set("user_id", profile.id, {
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return NextResponse.json(
    {
      success: true,
      token,
      user: {
        id: profile.id,
        email: profile.email,
      },
    },
    { status: 200 }
  );
}
