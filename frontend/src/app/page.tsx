"use client";

import { useQuery } from '@tanstack/react-query';
import { getStocks } from '@/lib/api';
import { Sidebar } from '@/components/ui/Sidebar';
import { Navbar } from '@/components/ui/Navbar';
import { StockCard } from '@/components/StockCard';
import { ArrowUpRight, TrendingUp, DollarSign, Wallet, MoreHorizontal } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const { data: stocks, isLoading, error } = useQuery({
    queryKey: ['stocks'],
    queryFn: getStocks,
    refetchInterval: 5000,
  });

  // Theme mapping for the colorful cards
  const themeColors = ['green', 'purple', 'yellow', 'pink', 'blue'] as const;

  return (
    <div className="flex h-screen bg-[#F8F9FD] font-sans text-gray-900 overflow-hidden">
      {/* Sidebar - Fixed Left */}
      <Sidebar />

      {/* Main Content - Scrollable */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Navbar />

        <main className="flex-1 overflow-y-auto px-8 pb-8">
          <div className="max-w-7xl mx-auto space-y-8">

            {/* Top Section: My Stocks (Horizontal Scroll or Grid) */}
            <section>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-700">Top Conviction Picks</h3>
                <Link href="/screener" className="text-sm font-bold text-pastel-purple hover:text-purple-700">View All</Link>
              </div>

              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-48 bg-white rounded-[32px] animate-pulse relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent skew-x-12 translate-x-[-100%] animate-shimmer" />
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="p-8 bg-white rounded-3xl text-center shadow-sm">
                  <p className="text-red-500 font-medium">Failed to load stocks. Backend might be unreachable.</p>
                  <p className="text-xs text-gray-400 mt-2">Check if Docker backend is running on port 8000.</p>
                </div>
              ) : stocks && stocks.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {stocks.slice(0, 4).map((stock: { symbol: string; name: string; price: number; change_percent: number; current_score: number }, index: number) => (
                    <StockCard
                      key={stock.symbol}
                      symbol={stock.symbol}
                      name={stock.name}
                      price={stock.price}
                      change={stock.change_percent}
                      score={stock.current_score}
                      variant="colorful"
                      colorTheme={themeColors[index % themeColors.length]}
                    />
                  ))}
                </div>
              ) : (
                <div className="p-12 bg-white rounded-3xl text-center shadow-sm border border-dashed border-gray-300">
                  <p className="text-gray-500 font-medium">No stocks found matching your criteria.</p>
                  <p className="text-sm text-gray-400 mt-1">Try populating the database.</p>
                </div>
              )}
            </section>

            <section className="bg-white rounded-3xl p-8 border border-gray-100">
              <h3 className="font-bold text-lg">Explore the data</h3>
              <p className="text-gray-500 mt-2">Open a company to inspect its price history and technical indicators, or filter scores in the screener. The bundled DEMO companies are synthetic fixtures.</p>
              <Link href="/screener" className="inline-block mt-4 text-purple-600 font-semibold">Open stock screener →</Link>
            </section>

            {/* Bottom Section: Watchlist / Market Pulse */}
            <section className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-gray-800">More Companies</h3>

              </div>

              <div className="space-y-4">
                {stocks && stocks.slice(4, 10).map((stock: { symbol: string; name: string; price: number; change_percent: number; current_score: number }) => (
                  <StockCard
                    key={stock.symbol}
                    symbol={stock.symbol}
                    name={stock.name}
                    price={stock.price}
                    change={stock.change_percent}
                    score={stock.current_score}
                    variant="minimal"
                  />
                ))}
                {(!stocks || stocks.length <= 4) && (
                  <div className="text-center py-10 text-gray-400">
                    <p>Add stocks to your watchlist to see them here.</p>
                  </div>
                )}
              </div>
            </section>

          </div>
        </main>
      </div>
    </div>
  );
}
