import { supabaseServer } from "@/lib/supabaseServer";
import { z } from "zod";
import argon2 from "argon2";

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ message: "Invalid input" }, { status: 400 });
  }

  const { email, password } = parsed.data;

  // 🔐 Hash password using argon2
  const hashedPassword = await argon2.hash(password);

  const { data, error } = await supabaseServer.auth.signUp({
    email,
    password, // Supabase stores its own auth password
  });

  if (error) {
    return Response.json({ message: error.message }, { status: 400 });
  }

  // Store profile details with hashed password
  const user = data?.user;
  if (user) {
    const { error: profileError } = await supabaseServer
      .from("profiles")
      .insert([
        {
          id: user.id,
          email,
          password: hashedPassword,
          created_at: new Date(),
        },
      ]);

    if (profileError) {
      console.error("Profile insert failed:", profileError);
    }
  }

  return Response.json({
    message: "Signup successful! Verify email to login.",
  });
}
