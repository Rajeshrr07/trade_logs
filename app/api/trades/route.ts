import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import { cookies } from "next/headers";

// GET TRADES
export async function GET() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("user_id")?.value;

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Not logged in" },
        { status: 401 }
      );
    }

    const { data, error } = await supabaseServer
      .from("trade_logs")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message },
      { status: 500 }
    );
  }
}

// ADD TRADE
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const cookieStore = await cookies();
    const userId = cookieStore.get("user_id")?.value;

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Not logged in" },
        { status: 401 }
      );
    }

    const totalInvest = body.buyPrice * body.quantity;

    const { data, error } = await supabaseServer
      .from("trade_logs")
      .insert([
        {
          user_id: userId,
          stock_name: body.stockName,
          buy_date: body.buyDate,
          buy_price: body.buyPrice,
          quantity: body.quantity,
          sell_date: body.sellDate ?? null,
          sell_price: body.sellPrice ?? null,
          status: body.status,
          profit_loss: 0,
          holding_days: body.holding,
          total_invest: totalInvest,
        },
      ])
      .select();

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message },
      { status: 500 }
    );
  }
}

// UPDATE TRADE
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const cookieStore = await cookies();
    const userId = cookieStore.get("user_id")?.value;

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Not logged in" },
        { status: 401 }
      );
    }

    const totalInvest = body.buyPrice * body.quantity;
    const plValue = body.sellPrice
      ? (body.sellPrice - body.buyPrice) * body.quantity
      : 0;

    const { data, error } = await supabaseServer
      .from("trade_logs")
      .update({
        stock_name: body.stockName,
        buy_date: body.buyDate,
        buy_price: body.buyPrice,
        quantity: body.quantity,
        sell_date: body.sellDate,
        sell_price: body.sellPrice,
        status: body.status,
        holding_days: body.holdingDays,
        total_invest: totalInvest,
        profit_loss: plValue,
      })
      .eq("id", body.id)
      .eq("user_id", userId)
      .select();

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message },
      { status: 500 }
    );
  }
}

// DELETE TRADE
export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const cookieStore = await cookies();
    const userId = cookieStore.get("user_id")?.value;

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Not logged in" },
        { status: 401 }
      );
    }

    const { error } = await supabaseServer
      .from("trade_logs")
      .delete()
      .eq("id", body.id)
      .eq("user_id", userId);

    if (error) throw error;

    return NextResponse.json({ success: true, message: "Deleted" });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message },
      { status: 500 }
    );
  }
}
