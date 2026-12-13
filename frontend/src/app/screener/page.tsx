'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Navbar } from '@/components/ui/Navbar';
import { StockCard } from '@/components/StockCard';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';

const fetchScreenerResults = async (minScore: number, sector: string) => {
    const params: { min_score: number; sector?: string } = { min_score: minScore };
    if (sector && sector !== 'All') params.sector = sector;
    const response = await api.get('/screener/', { params });
    return response.data;
};

export default function ScreenerPage() {
    const [minScore, setMinScore] = useState(60);
    const [sector, setSector] = useState('All');

    const { data: stocks, isLoading } = useQuery({
        queryKey: ['screener', minScore, sector],
        queryFn: () => fetchScreenerResults(minScore, sector)
    });

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main className="container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold mb-6">Stock Screener</h1>

                {/* Filters */}
                <div className="bg-white p-6 rounded-lg shadow-sm mb-8 border flex gap-6 flex-wrap">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Minimum Conviction Score: {minScore}
                        </label>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={minScore}
                            onChange={(e) => setMinScore(parseInt(e.target.value))}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Sector
                        </label>
                        <select
                            value={sector}
                            onChange={(e) => setSector(e.target.value)}
                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
                        >
                            <option>All</option>
                            <option>Technology</option>
                            <option>Banking</option>
                            <option>Finance</option>
                            <option>Energy</option>
                        </select>
                    </div>
                </div>

                {/* Results */}
                {isLoading ? (
                    <div className="flex justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {stocks?.map((scoreEntry: { symbol: string; final_score: number; stock?: { name: string; prices?: { close: number }[] } }) => {
                            const stock = scoreEntry.stock;
                            return (
                                <StockCard
                                    key={scoreEntry.symbol}
                                    symbol={scoreEntry.symbol}
                                    name={stock?.name || scoreEntry.symbol}
                                    score={scoreEntry.final_score || 0}
                                    price={stock?.prices?.[stock.prices.length - 1]?.close || 0}
                                    change={0}
                                />
                            )
                        })}
                        {!stocks?.length && <p className="text-gray-500">No stocks match your criteria.</p>}
                    </div>
                )}
            </main>
        </div>
    );
}
