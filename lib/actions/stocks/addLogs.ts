"use server";
import { supabaseServer } from "@/lib/supabaseServer";

export async function addTradeLog(form: FormData) {
  const supabase = supabaseServer();
  const user = (await supabase.auth.getUser()).data.user;

  if (!user) throw new Error("Unauthorized");

  const payload = {
    user_id: user.id,
    stock_name: form.get("stock_name") as string,
    buy_date: form.get("buy_date") as string,
    sell_date: (form.get("sell_date") as string) || null,
    buy_price: Number(form.get("buy_price")),
    sell_price: form.get("sell_price") ? Number(form.get("sell_price")) : null,
    quantity: Number(form.get("quantity")),
    notes: (form.get("notes") as string) || null,
  };

  const { data, error } = await supabase
    .from("trade_logs")
    .insert(payload)
    .select()
    .single();

  if (error) throw error;

  // Trigger DB stored calculation
  await supabase.rpc("calculate_trade_metrics", { log_id: data.id });

  return data;
}
