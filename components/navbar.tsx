import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export function Navbar() {
  return (
    <header className="py-6 px-6 container mx-auto flex flex-wrap items-center justify-between gap-4">
      {/* Brand Section */}
      <div className="flex flex-col">
        <h1 className="text-2xl font-bold  tracking-tight flex items-center">
          StockLog<span className="text-[#00df9a]">.in</span>
        </h1>
        <p className="text-xs">
          Track your buys, sells & analysis
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative w-full sm:w-auto max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/90" />
        <Input
          placeholder="Search NSE / BSE stocks..."
          className="
            bg-[#161a22] text-white border border-white/10 
            pl-10 h-10 rounded-xl placeholder:text-white/60 
            shadow-lg shadow-black/40
            focus-visible:ring-1 focus-visible:ring-[#00df9a]/70
            transition-all
          "
        />
      </div>
    </header>
  );
}
