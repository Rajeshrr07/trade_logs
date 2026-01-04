import { Navbar } from "@/components/navbar";
import { QuickEntry } from "@/components/quick-entry";
// import { StatsCards } from "@/components/stats-card";
import { TradeLog } from "@/components/trade-log";
// import LoginPage from "./login/page";

export default function Home() {
  return (
    <>
      <main className="min-h-screen  font-sans antialiased pb-20">
        <Navbar />
        <div className="container mx-auto px-6 space-y-10">
          <QuickEntry />
          {/* <StatsCards /> */}
          <TradeLog />
        </div>
      </main>
      {/* <LoginPage /> */}
    </>
  );
}
