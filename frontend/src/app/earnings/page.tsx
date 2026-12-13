'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getEarningsPrediction } from '@/lib/api';
import { Navbar } from '@/components/ui/Navbar';
import { Loader2, TrendingUp, TrendingDown, Target, Zap } from 'lucide-react';
import { formatCurrency, cn } from '@/lib/utils';

export default function EarningsPage() {
    const [symbol, setSymbol] = useState('RELIANCE');
    const [querySymbol, setQuerySymbol] = useState('RELIANCE');

    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['earnings', querySymbol],
        queryFn: () => getEarningsPrediction(querySymbol),
        enabled: !!querySymbol,
        retry: false
    });

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (symbol) setQuerySymbol(symbol.toUpperCase());
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main className="container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold mb-2 flex items-center">
                    <Zap className="mr-2 text-yellow-500" /> Earnings Surprise Predictor (Beta)
                </h1>
                <p className="text-gray-500 mb-8">AI-powered predictions for upcoming earnings calls.</p>

                {/* Search Bar */}
                <form onSubmit={handleSearch} className="flex gap-4 mb-8 max-w-lg">
                    <input
                        type="text"
                        value={symbol}
                        onChange={(e) => setSymbol(e.target.value)}
                        className="flex-1 border rounded-lg px-4 py-2"
                        placeholder="Enter Symbol (e.g. RELIANCE)"
                    />
                    <button type="submit" className="bg-primary text-white px-6 py-2 rounded-lg font-medium">
                        Predict
                    </button>
                </form>

                {isLoading ? (
                    <div className="flex justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : isError ? (
                    <div className="text-red-500">Error fetching prediction: {(error instanceof Error ? error.message : 'Unknown error') || 'Unknown error'}</div>
                ) : data ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                        {/* Main Prediction Card */}
                        <div className="bg-white p-8 rounded-xl shadow-lg border-2 border-primary/10">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold">{data.symbol}</h2>
                                    <p className="text-gray-500 text-sm">Illustrative Earnings Date: {data.next_earnings_date}</p>
                                </div>
                                <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">
                                    Model {data.model_version}
                                </div>
                            </div>

                            <div className="text-center py-6">
                                <p className="text-gray-500 font-medium mb-2">Predicted Surprise</p>
                                <div className={cn("text-5xl font-black mb-2",
                                    data.predicted_surprise_percent > 0 ? "text-green-600" : "text-red-600"
                                )}>
                                    {data.predicted_surprise_percent > 0 ? "+" : ""}{data.predicted_surprise_percent}%
                                </div>
                                <div className="text-sm text-gray-400">Confidence Score: {data.confidence_score}</div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mt-6 border-t pt-6">
                                <div className="text-center">
                                    <p className="text-gray-500 text-sm">Consensus EPS</p>
                                    <p className="font-bold text-xl">{data.consensus_eps}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-gray-500 text-sm">Predicted EPS</p>
                                    <p className="font-bold text-xl">{formatCurrency(data.predicted_eps)}</p>
                                </div>
                            </div>
                        </div>

                        {/* Sentiment & Insight Card */}
                        <div className="space-y-6">
                            <div className="bg-white p-6 rounded-lg shadow-sm border">
                                <h3 className="font-bold text-lg mb-4">Market Sentiment</h3>
                                <div className="flex items-center gap-4">
                                    <div className={cn("h-16 w-16 rounded-full flex items-center justify-center font-bold text-white text-xl",
                                        data.sentiment_analysis.label === 'Positive' ? 'bg-green-500' :
                                            data.sentiment_analysis.label === 'Negative' ? 'bg-red-500' : 'bg-gray-400'
                                    )}>
                                        {Math.round(data.sentiment_analysis.score * 100)}
                                    </div>
                                    <div>
                                        <p className="font-bold text-lg">{data.sentiment_analysis.label}</p>
                                        <p className="text-sm text-gray-500">Based on recent news & reports</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-blue-50 p-6 rounded-lg border border-blue-100">
                                <h3 className="font-bold text-blue-900 mb-2 flex items-center">
                                    <Target className="mr-2 h-5 w-5" /> AI Insight
                                </h3>
                                <p className="text-blue-800 text-sm leading-relaxed">
                                    This synthetic example shows an illustrative <strong>{data.predicted_surprise_percent > 0 ? "Upside" : "Downside"}</strong> surprise
                                    driven by {data.sentiment_analysis.label.toLowerCase()} sentiment and institutional accumulation patterns.
                                    These values are randomly generated to demonstrate the interface; they are not a validated forecast.
                                </p>
                            </div>
                        </div>

                    </div>
                ) : null}
            </main>
        </div>
    );
}
