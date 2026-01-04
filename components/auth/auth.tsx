"use client";

import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail, Eye, EyeOff, Lock } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const signinSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Minimum 6 characters"),
});

const signupSchema = z
  .object({
    email: z.string().email("Enter a valid email"),
    password: z.string().min(6, "Minimum 6 characters"),
    confirmPassword: z.string().min(6, "Minimum 6 characters"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

type SignInType = z.infer<typeof signinSchema>;
type SignUpType = z.infer<typeof signupSchema>;

export default function Auth() {
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [showCmf, setShowCmf] = useState(false);
  const [tab, setTab] = useState("signin");
  const router = useRouter();

  const form = useForm({
    resolver: zodResolver(tab === "signup" ? signupSchema : signinSchema),
    mode: "onChange",
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = form;

  const onSubmit = async (data: any) => {
    setLoading(true);

    try {
      if (tab === "signup") {
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: data.email, password: data.password }),
        });

        const result = await res.json();

        if (!res.ok) toast.error(result.message);
        else {
          toast.success("Signup successful!");
          reset(); // clear fields
          setTab("signin"); // auto switch tab
        }
      }

      if (tab === "signin") {
        const res = await fetch("/api/auth/signin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: data.email, password: data.password }),
        });

        const result = await res.json();
        if (!res.ok) toast.error(result.message);
        else {
          toast.success("Login success!");
          // Save token to localStorage (or use cookies later)
          localStorage.setItem("auth_token", result.token);
          localStorage.setItem("user", JSON.stringify(result.user));

          setTimeout(() => {
            router.push("/");
          }, 100);
        }
      }
    } catch {
      toast.error("Something went wrong");
    }

    setLoading(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#030712] px-4 text-white">
      <Card className="w-full max-w-md bg-[#0a0f1a] border border-white/10 rounded-2xl shadow-[0px_0px_30px_rgba(0,208,156,0.2)] p-6 backdrop-blur-lg transition-all duration-300">
        <h1 className="text-3xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-[#00d09c] to-[#00a67d] bg-clip-text text-transparent">
          Trade Journal
        </h1>

        <p className="text-sm text-white/60 mb-6">
          Log your Indian market stock trades with insights & performance
          tracking.
        </p>

        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="flex w-full bg-white/5 border border-white/10 p-1 rounded-xl mb-6">
            <TabsTrigger
              value="signin"
              className="w-full py-2 text-base font-bold text-white data-[state=active]:bg-[#00d09c] data-[state=active]:text-black rounded-lg transition-all"
            >
              Sign In
            </TabsTrigger>

            <TabsTrigger
              value="signup"
              className="w-full py-2 text-base font-bold text-white data-[state=active]:bg-[#00d09c] data-[state=active]:text-black rounded-lg transition-all"
            >
              Sign Up
            </TabsTrigger>
          </TabsList>

          {/* SIGN IN TAB */}
          <TabsContent value="signin" className="space-y-5">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-white/70">
                Email
              </label>
              <div className="relative mt-2">
                <Input
                  {...register("email")}
                  placeholder="you@gmail.com"
                  className="w-full text-white bg-white/5 border border-white/10 h-12 pr-10 rounded-xl"
                />
                <Mail className="absolute right-3 top-3 w-5 h-5 text-[#00d09c]/50" />
              </div>
              {errors.email && (
                <p className="text-red-400 text-xs text-right mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-white/70">
                Password
              </label>
              <div className="relative mt-2">
                <Input
                  {...register("password")}
                  type={showPwd ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full text-white bg-white/5 border border-white/10 h-12 pr-10 rounded-xl"
                />
                {showPwd ? (
                  <EyeOff
                    className="absolute right-3 top-3 w-5 h-5 text-[#00d09c]/50 cursor-pointer"
                    onClick={() => setShowPwd(false)}
                  />
                ) : (
                  <Eye
                    className="absolute right-3 top-3 w-5 h-5 text-[#00d09c]/50 cursor-pointer"
                    onClick={() => setShowPwd(true)}
                  />
                )}
              </div>
            </div>

            <Button
              disabled={loading}
              onClick={handleSubmit(onSubmit)}
              className="w-full bg-[#00d09c] text-black font-extrabold h-12 rounded-xl transition-all"
            >
              {loading ? "Signing in..." : "Login"}{" "}
              <span className="ml-2">→</span>
            </Button>
          </TabsContent>

          {/* SIGN UP TAB */}
          <TabsContent value="signup" className="space-y-5">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-white/70">
                Email
              </label>
              <div className="relative mt-2">
                <Input
                  {...register("email")}
                  placeholder="you@gmail.com"
                  className="w-full text-white bg-white/5 border border-white/10 h-12 pr-10 rounded-xl"
                />
                <Mail className="absolute right-3 top-3 w-5 h-5 text-[#00d09c]/50" />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-white/70">
                Create Password
              </label>
              <div className="relative mt-2">
                <Input
                  {...register("password")}
                  type={showPwd ? "text" : "password"}
                  placeholder="Create password"
                  className="w-full bg-white/5 text-white border border-white/10 h-12 pr-10 rounded-xl"
                />
                <Lock className="absolute right-3 top-3 w-5 h-5 text-[#00d09c]/50" />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-white/70">
                Confirm Password
              </label>
              <div className="relative mt-2">
                <Input
                  {...register("confirmPassword")}
                  type={showCmf ? "text" : "password"}
                  placeholder="Confirm password"
                  className="w-full text-white bg-white/5 border border-white/10 h-12 pr-10 rounded-xl"
                />
                {showCmf ? (
                  <EyeOff
                    className="absolute right-3 top-3 w-5 h-5 text-[#00d09c]/50 cursor-pointer"
                    onClick={() => setShowCmf(false)}
                  />
                ) : (
                  <Eye
                    className="absolute right-3 top-3 w-5 h-5 text-[#00d09c]/50 cursor-pointer"
                    onClick={() => setShowCmf(true)}
                  />
                )}
              </div>
            </div>

            {errors.confirmPassword && (
              <p className="text-red-400 text-xs text-right">
                {errors.confirmPassword.message}
              </p>
            )}

            <Button
              disabled={loading}
              onClick={handleSubmit(onSubmit)}
              className="w-full bg-[#00d09c] text-black font-extrabold h-12 rounded-xl transition-all duration-300 hover:shadow-[0px_0px_25px_rgba(0,208,156,0.7)]"
            >
              {loading ? "Creating..." : "Create Account"}{" "}
              <span className="ml-2">→</span>
            </Button>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
