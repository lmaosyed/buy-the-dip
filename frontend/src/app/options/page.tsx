'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getOptionsData } from '@/lib/api';
import { Navbar } from '@/components/ui/Navbar';
import { Loader2, Search, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { formatCurrency, cn } from '@/lib/utils'; // Assuming cn is strictly for classnames now

export default function OptionsPage() {
    const [symbol, setSymbol] = useState('NIFTY');
    const [querySymbol, setQuerySymbol] = useState('NIFTY');

    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['options', querySymbol],
        queryFn: () => getOptionsData(querySymbol),
        enabled: !!querySymbol,
        retry: false
    });

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (symbol) setQuerySymbol(symbol.toUpperCase());
    };

    const getSentimentColor = (pcr: number) => {
        if (pcr > 1.2) return 'text-green-600 bg-green-50'; // Bullish (High Put writing)
        if (pcr < 0.7) return 'text-red-600 bg-red-50'; // Bearish (High Call writing)
        return 'text-gray-600 bg-gray-50'; // Neutral
    };

    const getSignal = (pcr: number) => {
        if (pcr > 1.2) return { text: 'BULLISH', icon: <TrendingUp className="mr-1" /> };
        if (pcr < 0.7) return { text: 'BEARISH', icon: <TrendingDown className="mr-1" /> };
        return { text: 'NEUTRAL', icon: <Minus className="mr-1" /> };
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main className="container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold mb-6">Options Chain Analysis</h1>

                {/* Search Bar */}
                <form onSubmit={handleSearch} className="flex gap-4 mb-8 max-w-lg">
                    <input
                        type="text"
                        value={symbol}
                        onChange={(e) => setSymbol(e.target.value)}
                        className="flex-1 border rounded-lg px-4 py-2"
                        placeholder="Enter Symbol (e.g. NIFTY, INFY)"
                    />
                    <button type="submit" className="bg-primary text-white px-6 py-2 rounded-lg font-medium">
                        Analyze
                    </button>
                </form>

                {isLoading ? (
                    <div className="flex justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : isError ? (
                    <div className="text-red-500">Error fetching data: {(error instanceof Error ? error.message : 'Unknown error') || 'Unknown error'}</div>
                ) : data && !data.error ? (
                    <div className="space-y-8">
                        {/* Header / Summary */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="bg-white p-6 rounded-lg shadow-sm border">
                                <h3 className="text-sm font-medium text-gray-500">Put-Call Ratio (PCR)</h3>
                                <div className={`text-3xl font-bold mt-2 flex items-center ${getSentimentColor(data.pcr).split(' ')[0]}`}>
                                    {data.pcr}
                                </div>
                                <div className={`inline-flex items-center px-2 py-1 rounded text-xs font-bold mt-2 ${getSentimentColor(data.pcr)}`}>
                                    {getSignal(data.pcr).icon} {getSignal(data.pcr).text}
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-lg shadow-sm border">
                                <h3 className="text-sm font-medium text-gray-500">Max Pain</h3>
                                <div className="text-3xl font-bold mt-2 text-gray-900">
                                    {formatCurrency(data.max_pain_strike || (data.max_call_oi_strike + data.max_put_oi_strike) / 2)}
                                    {/* Simplified Max Pain visualization if API doesn't return exact */}
                                </div>
                                <p className="text-xs text-gray-500 mt-1">Expiry: {data.expiry}</p>
                            </div>

                            <div className="bg-white p-6 rounded-lg shadow-sm border">
                                <h3 className="text-sm font-medium text-gray-500">Major Resistance (Max Call OI)</h3>
                                <div className="text-3xl font-bold mt-2 text-red-600">
                                    {formatCurrency(data.max_call_oi_strike)}
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-lg shadow-sm border">
                                <h3 className="text-sm font-medium text-gray-500">Major Support (Max Put OI)</h3>
                                <div className="text-3xl font-bold mt-2 text-green-600">
                                    {formatCurrency(data.max_put_oi_strike)}
                                </div>
                            </div>
                        </div>

                        {/* Option Chain Table */}
                        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                            <div className="px-6 py-4 border-b">
                                <h3 className="font-bold">Option Chain Data (Nearest Expiry)</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm">
                                    <thead className="bg-gray-50 text-xs uppercase font-medium text-gray-500">
                                        <tr>
                                            <th className="px-4 py-3 text-center bg-green-50">Call OI</th>
                                            <th className="px-4 py-3 text-center bg-green-50">Call LTP</th>
                                            <th className="px-4 py-3 text-center bg-gray-100">Strike</th>
                                            <th className="px-4 py-3 text-center bg-red-50">Put LTP</th>
                                            <th className="px-4 py-3 text-center bg-red-50">Put OI</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {data.option_chain.map((row: { strike: number; ce_oi: number; ce_ltp: number; pe_oi: number; pe_ltp: number }) => (
                                            <tr key={row.strike} className="hover:bg-gray-50">
                                                <td className="px-4 py-2 text-center relative">
                                                    <div className="absolute inset-0 bg-green-100 opacity-20" style={{ width: `${Math.min(row.ce_oi / 50000 * 100, 100)}%` }}></div>
                                                    <span className="relative z-10">{row.ce_oi.toLocaleString()}</span>
                                                </td>
                                                <td className="px-4 py-2 text-center text-green-700">{row.ce_ltp}</td>
                                                <td className="px-4 py-2 text-center font-bold bg-gray-50">{row.strike}</td>
                                                <td className="px-4 py-2 text-center text-red-700">{row.pe_ltp}</td>
                                                <td className="px-4 py-2 text-center relative">
                                                    <div className="absolute inset-0 bg-red-100 opacity-20" style={{ width: `${Math.min(row.pe_oi / 50000 * 100, 100)}%` }}></div>
                                                    <span className="relative z-10">{row.pe_oi.toLocaleString()}</span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-gray-500">No data available. Try checking the symbol or connection.</div>
                )}
            </main>
        </div>
    );
}
