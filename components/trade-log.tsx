"use client";

import React, { useEffect, useState } from "react";
import { Edit3, Trash2, Save, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { getComaPrice } from "@/lib/utils";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function TradeLog() {
  const { data, error, isLoading, mutate } = useSWR("/api/trades", fetcher);

  const trades = data?.success ? data.data : [];

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRow, setEditRow] = useState<any>({});

  // Listen for trade-added event (triggered from QuickEntry)
  useEffect(() => {
    const handler = () => mutate();
    window.addEventListener("trade-added", handler);
    return () => window.removeEventListener("trade-added", handler);
  }, [mutate]);

  // Open Edit Mode
  const openEdit = (trade: any) => {
    setEditingId(trade.id);
    setEditRow({
      id: trade.id,
      stockName: trade.stock_name,
      buyDate: trade.buy_date,
      buyPrice: trade.buy_price,
      quantity: trade.quantity,
      sellDate: trade.sell_date,
      sellPrice: trade.sell_price,
      status: trade.status,
      holding: trade.holding_days,
      totalInvest: trade.total_invest,
    });
  };

  // Handle Change
  const handleChange = (field: string, value: any) => {
    setEditRow({ ...editRow, [field]: value });
  };

  // Save Inline Edit (PUT API)
  const saveInlineEdit = async () => {
    const payload = {
      id: editRow.id,
      stockName: editRow.stockName,
      buyDate: editRow.buyDate,
      buyPrice: editRow.buyPrice,
      quantity: editRow.quantity,
      sellDate: editRow.sellDate ?? null,
      sellPrice: editRow.sellPrice ?? null,
      status: editRow.status,
      holdingDays: editRow.holding ?? 0,
      totalInvest: editRow.buyPrice * editRow.quantity,
    };

    const res = await fetch("/api/trades", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await res.json();

    if (result.success) {
      toast.success("Updated!");
      mutate();
      setEditingId(null);
    } else {
      toast.error(result.message);
    }
  };

  // Delete Trade (DELETE API)
  const deleteTrade = async (id: string) => {
    const res = await fetch("/api/trades", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    const result = await res.json();

    if (result.success) {
      toast.success("Deleted!");
      mutate();
    } else {
      toast.error(result.message);
    }
  };

  // Calculate P/L
  const calculatePL = (t: any) => {
    if (t.sell_price == null) return null;
    return (t.sell_price - t.buy_price) * t.quantity;
  };

  // Calculate Total P/L
  const calculateTotalPL = () =>
    trades.reduce((acc, t) => acc + (calculatePL(t) || 0), 0);

  const totalPL = calculateTotalPL();

  if (isLoading)
    return <p className="text-center text-slate-500">Loading...</p>;
  if (error)
    return <p className="text-center text-red-500">Failed to load trades</p>;

  return (
    <div className="p-5 bg-slate-50 flex flex-col items-center">
      <div className="w-full bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-4">
          <h2 className="text-center text-xl font-bold">Trade Logs</h2>
        </div>

        {/* Table */}
        <div className="w-full overflow-x-auto p-4">
          <table className="w-max min-w-full text-xs sm:text-sm text-slate-800">
            <thead className="bg-slate-100 text-slate-700 uppercase tracking-wide">
              <tr>
                {[
                  "Stock",
                  "Buy Date",
                  "Buy Price",
                  "Qty",
                  "Sell Date",
                  "Sell Price",
                  "Holding Days",
                  "Status",
                  "Total Invest",
                  "P/L",
                  "Actions",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-2 text-center whitespace-nowrap border-b"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y text-center">
              {trades.map((trade) => {
                const pl = calculatePL(trade);

                return (
                  <tr key={trade.id} className="hover:bg-slate-50 transition">
                    {/* Stock */}
                    <td className="px-4 py-2 font-semibold">
                      {editingId === trade.id ? (
                        <input
                          className="w-24 text-center border rounded-lg p-1"
                          value={editRow.stockName}
                          onChange={(e) =>
                            handleChange("stockName", e.target.value)
                          }
                        />
                      ) : (
                        trade.stock_name
                      )}
                    </td>

                    {/* Buy Date */}
                    <td className="px-4 py-2">
                      {editingId === trade.id ? (
                        <input
                          className="w-28 text-center border rounded-lg p-1 text-xs"
                          value={editRow.buyDate}
                          onChange={(e) =>
                            handleChange("buyDate", e.target.value)
                          }
                        />
                      ) : (
                        <span className="text-xs">{trade.buy_date}</span>
                      )}
                    </td>

                    {/* Buy Price */}
                    <td className="px-4 py-2">
                      {editingId === trade.id ? (
                        <input
                          type="number"
                          step="0.01"
                          className="w-16 text-center border rounded-lg p-1"
                          value={editRow.buyPrice}
                          onChange={(e) =>
                            handleChange(
                              "buyPrice",
                              parseFloat(e.target.value) || 0
                            )
                          }
                        />
                      ) : (
                        getComaPrice(trade.buy_price)
                      )}
                    </td>

                    {/* Quantity */}
                    <td className="px-4 py-2">
                      {editingId === trade.id ? (
                        <input
                          type="number"
                          className="w-14 text-center border rounded-lg p-1"
                          value={editRow.quantity}
                          onChange={(e) =>
                            handleChange("quantity", +e.target.value)
                          }
                        />
                      ) : (
                        trade.quantity
                      )}
                    </td>

                    {/* Sell Date */}
                    <td className="px-4 py-2">
                      {editingId === trade.id ? (
                        <input
                          className="w-28 text-center border rounded-lg p-1 text-xs"
                          value={editRow.sellDate ?? ""}
                          onChange={(e) =>
                            handleChange("sellDate", e.target.value)
                          }
                        />
                      ) : (
                        trade.sell_date || "-"
                      )}
                    </td>

                    {/* Sell Price */}
                    <td className="px-4 py-2">
                      {editingId === trade.id ? (
                        <input
                          type="number"
                          step="0.01"
                          className="w-16 text-center border rounded-lg p-1"
                          value={editRow.sellPrice ?? ""}
                          onChange={(e) =>
                            handleChange(
                              "sellPrice",
                              parseFloat(e.target.value) || null
                            )
                          }
                        />
                      ) : trade.sell_price != null ? (
                        getComaPrice(trade.sell_price)
                      ) : (
                        "-"
                      )}
                    </td>

                    {/* Holding Days */}
                    <td className="px-4 py-2">
                      {editingId === trade.id ? (
                        <input
                          type="number"
                          className="w-12 text-center border rounded-lg p-1 text-xs"
                          value={editRow.holding ?? 0}
                          onChange={(e) =>
                            handleChange("holding", +e.target.value)
                          }
                        />
                      ) : (
                        `${trade.holding_days ?? 0} days`
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-4 py-2">
                      {editingId === trade.id ? (
                        <select
                          className="w-24 text-center border rounded-lg p-1 text-xs"
                          value={editRow.status}
                          onChange={(e) =>
                            handleChange("status", e.target.value)
                          }
                        >
                          <option value="profit">Profit</option>
                          <option value="holding">Holding</option>
                          <option value="loss">Loss</option>
                          {/* <option value="target">Target Hit</option> */}
                        </select>
                      ) : (
                        <Badge
                          className={`text-white px-3 py-1 rounded-lg ${
                            trade.status === "profit"
                              ? "bg-green-500"
                              : trade.status === "loss"
                              ? "bg-red-500"
                              : "bg-blue-500"
                          }`}
                        >
                          {trade.status === "profit"
                            ? "Profit"
                            : trade.status === "loss"
                            ? "Loss"
                            : "Holding"}
                        </Badge>
                      )}
                    </td>

                    {/* Total Invest */}
                    <td className="px-4 py-2">
                      {getComaPrice(trade.total_invest)}
                    </td>

                    {/* P/L */}
                    <td className="px-4 py-2 font-bold">
                      {pl !== null ? (
                        <span
                          className={
                            pl >= 0 ? "text-green-600" : "text-red-600"
                          }
                        >
                          {pl >= 0 ? "+" : "-"}₹{Math.abs(pl).toLocaleString()}
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-2 flex justify-center gap-2">
                      {editingId === trade.id ? (
                        <>
                          <Button
                            size="icon"
                            onClick={saveInlineEdit}
                            className="h-7 w-7 bg-green-600 text-white rounded-lg"
                          >
                            <Save size={12} />
                          </Button>
                          <Button
                            size="icon"
                            onClick={() => setEditingId(null)}
                            className="h-7 w-7 bg-red-500 text-white rounded-lg"
                          >
                            <XCircle size={12} />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            size="icon"
                            onClick={() => openEdit(trade)}
                            className="h-7 w-7 bg-blue-600 text-white rounded-lg"
                          >
                            <Edit3 size={12} />
                          </Button>
                          <Button
                            size="icon"
                            onClick={() => deleteTrade(trade.id)}
                            className="h-7 w-7 bg-red-600 text-white rounded-lg"
                          >
                            <Trash2 size={12} />
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>

            {/* Total Footer */}
            <tfoot className="bg-slate-100 border-t-2">
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-3 text-right font-bold text-slate-700"
                >
                  Total P/L:
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`text-lg font-bold ${
                      totalPL >= 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {totalPL >= 0 ? "+" : "-"}₹
                    {Math.abs(totalPL).toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
