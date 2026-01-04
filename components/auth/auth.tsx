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

export default function Auth() {
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [showCmf, setShowCmf] = useState(false);
  const router = useRouter();
  const [tab, setTab] = useState("signin");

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
          reset();
          setTab("signin");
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
          localStorage.setItem("auth_token", result.token);
          localStorage.setItem("user", JSON.stringify(result.user));

          setTimeout(() => router.push("/"), 100);
        }
      }
    } catch {
      toast.error("Something went wrong");
    }
    setLoading(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-white px-4">
      <Card className="w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-lg p-6">
        <h1 className="text-3xl font-bold mb-2 text-black">Trade Journal</h1>

        <p className="text-sm text-gray-500 mb-6">
          Log your Indian market stock trades with insights & performance
          tracking.
        </p>

        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="flex w-full bg-gray-100 p-1 rounded-xl mb-6">
            <TabsTrigger
              value="signin"
              className="w-full py-2 text-base font-semibold text-gray-700 data-[state=active]:bg-black data-[state=active]:text-white rounded-lg"
            >
              Sign In
            </TabsTrigger>

            <TabsTrigger
              value="signup"
              className="w-full py-2 text-base font-semibold text-gray-700 data-[state=active]:bg-black data-[state=active]:text-white rounded-lg"
            >
              Sign Up
            </TabsTrigger>
          </TabsList>

          {/* SIGN IN */}
          <TabsContent value="signin" className="space-y-5">
            <div>
              <label className="text-xs font-medium text-gray-600">Email</label>
              <div className="relative mt-1">
                <Input
                  {...register("email")}
                  placeholder="you@gmail.com"
                  className="w-full bg-gray-50 border border-gray-300 h-12 pr-10 rounded-xl text-gray-900"
                />
                <Mail className="absolute right-3 top-3.5 w-5 h-5 text-gray-400" />
              </div>
              {errors.email && (
                <p className="text-red-500 text-xs text-right mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600">
                Password
              </label>
              <div className="relative mt-1">
                <Input
                  {...register("password")}
                  type={showPwd ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full bg-gray-50 border border-gray-300 h-12 pr-10 rounded-xl text-gray-900"
                />
                {showPwd ? (
                  <EyeOff
                    className="absolute right-3 top-3.5 w-5 h-5 text-gray-400 cursor-pointer"
                    onClick={() => setShowPwd(false)}
                  />
                ) : (
                  <Eye
                    className="absolute right-3 top-3.5 w-5 h-5 text-gray-400 cursor-pointer"
                    onClick={() => setShowPwd(true)}
                  />
                )}
              </div>
            </div>

            <Button
              disabled={loading}
              onClick={handleSubmit(onSubmit)}
              className="w-full bg-black text-white font-bold h-12 rounded-xl hover:shadow-md"
            >
              {loading ? "Signing in..." : "Login"}{" "}
              <span className="ml-2">→</span>
            </Button>
          </TabsContent>

          {/* SIGN UP */}
          <TabsContent value="signup" className="space-y-5">
            <div>
              <label className="text-xs font-medium text-gray-600">Email</label>
              <div className="relative mt-1">
                <Input
                  {...register("email")}
                  placeholder="you@gmail.com"
                  className="w-full bg-gray-50 border border-gray-300 h-12 pr-10 rounded-xl text-gray-900"
                />
                <Mail className="absolute right-3 top-3.5 w-5 h-5 text-gray-400" />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600">
                Create Password
              </label>
              <div className="relative mt-1">
                <Input
                  {...register("password")}
                  type={showPwd ? "text" : "password"}
                  placeholder="Create password"
                  className="w-full bg-gray-50 border border-gray-300 h-12 pr-10 rounded-xl text-gray-900"
                />
                <Lock className="absolute right-3 top-3.5 w-5 h-5 text-gray-400" />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600">
                Confirm Password
              </label>
              <div className="relative mt-1">
                <Input
                  {...register("confirmPassword")}
                  type={showCmf ? "text" : "password"}
                  placeholder="Confirm password"
                  className="w-full bg-gray-50 border border-gray-300 h-12 pr-10 rounded-xl text-gray-900"
                />
                {showCmf ? (
                  <EyeOff
                    className="absolute right-3 top-3.5 w-5 h-5 text-gray-400 cursor-pointer"
                    onClick={() => setShowCmf(false)}
                  />
                ) : (
                  <Eye
                    className="absolute right-3 top-3.5 w-5 h-5 text-gray-400 cursor-pointer"
                    onClick={() => setShowCmf(true)}
                  />
                )}
              </div>
            </div>

            {errors.confirmPassword && (
              <p className="text-red-500 text-xs text-right">
                {errors.confirmPassword.message}
              </p>
            )}

            <Button
              disabled={loading}
              onClick={handleSubmit(onSubmit)}
              className="w-full bg-black text-white font-bold h-12 rounded-xl hover:shadow-md"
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
