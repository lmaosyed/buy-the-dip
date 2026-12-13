'use client';

import { useQuery } from '@tanstack/react-query';
import { getStockDetail } from '@/lib/api';
import { Navbar } from '@/components/ui/Navbar';
import { Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';
import { useParams } from 'next/navigation';
// Note: We need to implement charts soon

export default function StockDetail() {
    const params = useParams();
    const symbol = params.symbol as string;

    const { data: stock, isLoading } = useQuery({
        queryKey: ['stock', symbol],
        queryFn: () => getStockDetail(symbol)
    });

    if (isLoading) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>;
    }

    if (!stock) {
        return <div>Stock not found</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main className="container mx-auto px-4 py-8">
                <Link href="/" className="flex items-center text-sm text-gray-500 hover:text-primary mb-6">
                    <ArrowLeft size={16} className="mr-1" /> Back to Dashboard
                </Link>

                {/* Header */}
                <div className="flex justify-between items-start mb-8">
                    <div>
                        <h1 className="text-3xl font-bold">{stock.name} ({stock.symbol})</h1>
                        <div className="text-gray-500 mt-1">{stock.sector} • Large Cap</div>
                        <div className="text-3xl font-bold mt-4">{formatCurrency(stock.price?.close || 0)}</div>
                    </div>

                    <div className="text-right">
                        <div className="text-sm text-gray-500 mb-1">Conviction Score</div>
                        <div className="text-4xl font-bold text-green-600">
                            {stock.score?.final_score || 0}/100
                        </div>
                        <div className="text-sm font-medium text-green-700 bg-green-100 px-3 py-1 rounded inline-block mt-2">
                            High Conviction
                        </div>
                    </div>
                </div>

                {/* Charts & Breakdown Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Chart Column */}
                    <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-sm border h-[400px]">
                        <h3 className="font-bold mb-4">Price Action</h3>
                        <div className="bg-gray-100 h-full flex items-center justify-center text-gray-400">
                            [Chart Component Placeholder]
                        </div>
                    </div>

                    {/* Score Breakdown Column */}
                    <div className="space-y-4">
                        <h3 className="font-bold text-lg mb-2">Score Analysis</h3>

                        <ScoreBar label="Technical" score={stock.score?.technical_score} color="bg-blue-500" />
                        <ScoreBar label="Fundamental" score={stock.score?.fundamental_score} color="bg-green-500" />
                        <ScoreBar label="Institutional" score={stock.score?.institutional_score} color="bg-purple-500" />
                        <ScoreBar label="Sentiment" score={stock.score?.sentiment_score} color="bg-pink-500" />
                        <ScoreBar label="Macro" score={stock.score?.macro_score} color="bg-yellow-500" />

                        <div className="bg-blue-50 p-4 rounded-lg mt-6">
                            <h4 className="font-bold text-blue-900 mb-2">AI Thesis</h4>
                            <p className="text-sm text-blue-800">
                                {stock.symbol} shows strong technical momentum combined with robust fundamentals. Institutional flows have been positive over the last month.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Detailed Metrics */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Detail Cards... */}
                </div>

            </main>
        </div>
    );
}

function ScoreBar({ label, score, color }: { label: string, score: number, color: string }) {
    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border">
            <div className="flex justify-between mb-2">
                <span className="font-medium text-sm">{label}</span>
                <span className="font-bold text-sm">{score}/100</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className={`h-full ${color}`} style={{ width: `${score}%` }}></div>
            </div>
        </div>
    )
}
