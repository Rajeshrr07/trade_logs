"use client";

import { Plus, CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect } from "react";
import { useSWRConfig } from "swr";

const tradeSchema = z.object({
  stockName: z.string().min(2, "Stock name is required"),
  buyDate: z.date({ required_error: "Buy date required" }),
  buyPrice: z.coerce.number().positive("Enter valid buy price"),
  quantity: z.coerce.number().min(1, "Quantity must be at least 1"),
  sellDate: z.date().optional().nullable(),
  sellPrice: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.number().positive("Enter valid sell price").nullable().optional()
  ),
  status: z.string().min(1, "Status required"),
  holding: z.coerce.number().positive("Enter valid holding days"),
  totalInvest: z.coerce.number().positive("Enter valid total amount"),
});

type TradeForm = z.infer<typeof tradeSchema>;

export function QuickEntry() {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<TradeForm>({
    resolver: zodResolver(tradeSchema),
    defaultValues: {
      sellDate: null,
      sellPrice: null,
      status: "holding",
      quantity: 1,
    },
  });
  const { mutable } = useSWRConfig();
  const onSubmit = async (data: TradeForm) => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "null");

    if (!storedUser?.id) {
      toast.error("You must login first");
      return;
    }

    const payload = {
      user_id: storedUser.id,
      stockName: data.stockName,
      buyDate: format(data.buyDate, "yyyy-MM-dd"),
      quantity: data.quantity,
      buyPrice: parseFloat(data.buyPrice.toString()),
      sellDate: data.sellDate ? format(data.sellDate, "yyyy-MM-dd") : null,
      sellPrice: data.sellPrice ? parseFloat(data.sellPrice.toString()) : null,
      status: data.status,
      holding: data.holding,
      totalInvest: parseFloat(data.totalInvest.toString()),
    };

    const res = await fetch("/api/trades", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await res.json();

    if (result.success) {
      toast.success("Trade log saved!");
      reset();
      mutable("api/trades");
    } else {
      toast.error("Insert failed: " + result.message);
    }
  };

  const buyPrice = watch("buyPrice");
  const quantity = watch("quantity");

  useEffect(() => {
    if (buyPrice && quantity) {
      const total = parseFloat((buyPrice * quantity).toFixed(2));
      setValue("totalInvest", total, { shouldValidate: true });
    }
  }, [buyPrice, quantity, setValue]);

  return (
    <section className="space-y-6">
      {/* White Card Wrapper */}
      <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-6">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-black">Quick Log Entry</h2>
            <p className="text-sm text-slate-600 mt-1">
              Add or update your stock trades instantly.
            </p>
          </div>
          <span className="text-xs text-slate-400">Auto date: 08 Jan 2026</span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Input Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
            {/* Stock Name */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Stock Name (NSE/BSE)
              </label>
              <Input
                {...register("stockName")}
                placeholder="E.g., Kiri Industries"
                className="bg-slate-50 border border-slate-300 h-11 rounded-xl text-black placeholder:text-slate-400"
              />
              {errors.stockName && (
                <p className="text-xs text-red-500">
                  {errors.stockName.message}
                </p>
              )}
            </div>

            {/* Buy Date */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Buy Date
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start bg-slate-50 border border-slate-300 text-black h-11 rounded-xl"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 text-slate-500" />
                    {watch("buyDate")
                      ? format(watch("buyDate"), "dd-MM-yyyy")
                      : "Pick Buy Date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="bg-white border border-slate-200 shadow-lg rounded-xl">
                  <Calendar
                    mode="single"
                    selected={watch("buyDate") ?? undefined}
                    onSelect={(date) => setValue("buyDate", date!)}
                  />
                </PopoverContent>
              </Popover>
              {errors.buyDate && (
                <p className="text-xs text-red-500">{errors.buyDate.message}</p>
              )}
            </div>

            {/* Buy Price */}
            <div className="space-y-2 relative">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Buy Price (₹)
              </label>
              <Input
                {...register("buyPrice")}
                type="number"
                step="0.01"
                placeholder="355.00"
                className="bg-slate-50 border border-slate-300 h-11 rounded-xl text-black pl-7 placeholder:text-slate-400"
              />
              <span className="absolute left-3 top-[38px] text-slate-500 text-sm">
                ₹
              </span>
              {errors.buyPrice && (
                <p className="text-xs text-red-500">
                  {errors.buyPrice.message}
                </p>
              )}
            </div>

            {/* Quantity */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Quantity
              </label>
              <Input
                {...register("quantity")}
                type="number"
                placeholder="10"
                className="bg-slate-50 border border-slate-300 h-11 rounded-xl text-black placeholder:text-slate-400"
              />
              {errors.quantity && (
                <p className="text-xs text-red-500">
                  {errors.quantity.message}
                </p>
              )}
            </div>

            {/* Sell Date */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Sell Date (optional)
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start bg-slate-50 border border-slate-300 text-black h-11 rounded-xl"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 text-slate-500" />
                    {watch("sellDate")
                      ? format(watch("sellDate")!, "dd-MM-yyyy")
                      : "Pick Sell Date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="bg-white border border-slate-200 shadow-lg rounded-xl">
                  <Calendar
                    mode="single"
                    selected={watch("sellDate") ?? undefined}
                    onSelect={(date) => setValue("sellDate", date)}
                  />
                </PopoverContent>
              </Popover>
              {errors.sellDate && (
                <p className="text-xs text-red-500">
                  {errors.sellDate.message}
                </p>
              )}
            </div>

            {/* Sell Price */}
            <div className="space-y-2 relative">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Sell Price (₹, optional)
              </label>
              <Input
                {...register("sellPrice")}
                type="number"
                step="0.01"
                placeholder="555.00"
                className="bg-slate-50 border border-slate-300 h-11 rounded-xl text-black pl-7 placeholder:text-slate-400"
              />
              <span className="absolute left-3 top-[38px] text-slate-500 text-sm">
                ₹
              </span>
              {errors.sellPrice && (
                <p className="text-xs text-red-500">
                  {errors.sellPrice.message}
                </p>
              )}
            </div>

            {/* Total Investment */}
            <div className="space-y-2 relative">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Total Investment (₹)
              </label>
              <Input
                {...register("totalInvest")}
                type="number"
                step="0.01"
                placeholder="10,000"
                className="bg-slate-50 border border-slate-300 h-11 rounded-xl text-black pl-7 placeholder:text-slate-400"
                readOnly
              />
              <span className="absolute left-3 top-[38px] text-slate-500 text-sm">
                ₹
              </span>
              {errors.totalInvest && (
                <p className="text-xs text-red-500">
                  {errors.totalInvest.message}
                </p>
              )}
            </div>

            {/* Holding Days */}
            <div className="space-y-2 relative">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Holding Days
              </label>
              <Input
                {...register("holding")}
                type="number"
                placeholder="holding days"
                className="bg-slate-50 border border-slate-300 h-11 rounded-xl text-black placeholder:text-slate-400"
              />
              {errors.holding && (
                <p className="text-xs text-red-500">{errors.holding.message}</p>
              )}
            </div>

            {/* Status */}
            <div className="space-y-2 ">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Status
              </label>
              <Select
                onValueChange={(v) => setValue("status", v)}
                defaultValue="holding"
              >
                <SelectTrigger className="bg-slate-50 border border-slate-300 h-11 rounded-xl text-black">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent className="bg-white border border-slate-200 text-black shadow-lg rounded-xl">
                  <SelectItem value="sold">Sold</SelectItem>
                  <SelectItem value="holding">Holding</SelectItem>
                  <SelectItem value="sl">Stop-Loss Hit</SelectItem>
                  <SelectItem value="target">Target Hit</SelectItem>
                </SelectContent>
              </Select>
              {errors.status && (
                <p className="text-xs text-red-500">{errors.status.message}</p>
              )}
            </div>
          </div>

          {/* Submit */}
          <Button
            type="submit"
            className="bg-black hover:bg-slate-800 text-white font-bold h-11 px-6 gap-2 rounded-xl mt-6 shadow-md"
          >
            <Plus className="h-5 w-5" /> Add Log
          </Button>
        </form>
      </div>
    </section>
  );
}
