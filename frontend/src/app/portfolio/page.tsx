'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { analyzePortfolio } from '@/lib/api';
import { Navbar } from '@/components/ui/Navbar';
import { Loader2, Plus, Trash2, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface PortfolioItem {
    symbol: string;
    quantity: number;
    avg_price: number;
}

export default function PortfolioPage() {
    const [holdings, setHoldings] = useState<PortfolioItem[]>([
        { symbol: '', quantity: 0, avg_price: 0 }
    ]);
    const [showResults, setShowResults] = useState(false);

    const mutation = useMutation({
        mutationFn: analyzePortfolio,
        onSuccess: () => setShowResults(true),
    });

    const addRow = () => {
        setHoldings([...holdings, { symbol: '', quantity: 0, avg_price: 0 }]);
    };

    const removeRow = (index: number) => {
        const newHoldings = [...holdings];
        newHoldings.splice(index, 1);
        setHoldings(newHoldings);
    };

    const updateRow = (index: number, field: keyof PortfolioItem, value: string | number) => {
        const newHoldings = [...holdings];
        if (field === "symbol") newHoldings[index].symbol = String(value);
        else newHoldings[index][field] = Number(value);
        setHoldings(newHoldings);
    };

    const handleAnalyze = () => {
        const validHoldings = holdings.filter(h => h.symbol && h.quantity > 0);
        if (validHoldings.length === 0) return;
        mutation.mutate(validHoldings);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main className="container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold mb-6">Portfolio Analyzer</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Input Section */}
                    <div className="bg-white p-6 rounded-lg shadow-sm border h-fit">
                        <h2 className="font-bold text-lg mb-4">Input Holdings</h2>
                        <div className="space-y-4">
                            {holdings.map((item, index) => (
                                <div key={index} className="flex gap-2 items-end">
                                    <div className="flex-1">
                                        <label className="block text-xs font-medium text-gray-700 mb-1">Symbol</label>
                                        <input
                                            type="text"
                                            value={item.symbol}
                                            onChange={(e) => updateRow(index, 'symbol', e.target.value.toUpperCase())}
                                            className="w-full border rounded px-3 py-2 text-sm"
                                            placeholder="RELIANCE"
                                        />
                                    </div>
                                    <div className="w-20">
                                        <label className="block text-xs font-medium text-gray-700 mb-1">Qty</label>
                                        <input
                                            type="number"
                                            value={item.quantity}
                                            onChange={(e) => updateRow(index, 'quantity', parseInt(e.target.value))}
                                            className="w-full border rounded px-3 py-2 text-sm"
                                        />
                                    </div>
                                    <div className="w-24">
                                        <label className="block text-xs font-medium text-gray-700 mb-1">Avg Price</label>
                                        <input
                                            type="number"
                                            value={item.avg_price}
                                            onChange={(e) => updateRow(index, 'avg_price', parseFloat(e.target.value))}
                                            className="w-full border rounded px-3 py-2 text-sm"
                                        />
                                    </div>
                                    <button
                                        onClick={() => removeRow(index)}
                                        className="p-2 text-red-500 hover:bg-red-50 rounded"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}

                            <button
                                onClick={addRow}
                                className="flex items-center text-sm text-primary hover:underline mt-2"
                            >
                                <Plus size={16} className="mr-1" /> Add Stock
                            </button>

                            <button
                                onClick={handleAnalyze}
                                disabled={mutation.isPending}
                                className="w-full bg-primary text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors mt-6 flex justify-center"
                            >
                                {mutation.isPending ? <Loader2 className="animate-spin" /> : 'Analyze Portfolio'}
                            </button>
                        </div>
                    </div>

                    {/* Results Section */}
                    <div className="lg:col-span-2">
                        {!showResults && !mutation.data ? (
                            <div className="h-64 flex flex-col items-center justify-center text-gray-400 border-2 border-dashed rounded-lg">
                                <TrendingUp size={48} className="mb-4 opacity-20" />
                                <p>Enter your holdings to get an AI conviction analysis.</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {/* Summary Cards */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="bg-white p-6 rounded-lg shadow-sm border">
                                        <h3 className="text-sm font-medium text-gray-500">Portfolio Score</h3>
                                        <div className={cn("text-4xl font-bold mt-2",
                                            mutation.data.portfolio_score >= 70 ? "text-green-600" :
                                                mutation.data.portfolio_score >= 40 ? "text-yellow-500" : "text-red-500"
                                        )}>
                                            {mutation.data.portfolio_score}/100
                                        </div>
                                        <p className="text-sm text-gray-500 mt-1">Weighted Average Conviction</p>
                                    </div>
                                    <div className="bg-white p-6 rounded-lg shadow-sm border">
                                        <h3 className="text-sm font-medium text-gray-500">Total Value</h3>
                                        <div className="text-4xl font-bold mt-2 text-gray-900">
                                            {formatCurrency(mutation.data.total_value)}
                                        </div>
                                    </div>
                                </div>

                                {/* Recommendations */}
                                {mutation.data.recommendations.length > 0 && (
                                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg">
                                        <h3 className="font-bold text-blue-900 mb-2 flex items-center">
                                            <AlertTriangle size={18} className="mr-2" /> AI Insights
                                        </h3>
                                        <ul className="list-disc list-inside space-y-1 text-sm text-blue-800">
                                            {mutation.data.recommendations.map((rec: string, i: number) => (
                                                <li key={i}>{rec}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* Detailed Table */}
                                <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Value</th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">P&L</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {mutation.data.holdings_analysis.map((item: { symbol: string; quantity: number; current_price: number; score: number; current_value: number; pnl: number; pnl_percent: number }) => (
                                                <tr key={item.symbol}>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="font-bold">{item.symbol}</div>
                                                        <div className="text-xs text-gray-500">{item.quantity} units @ {formatCurrency(item.current_price)}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                                        <span className={cn("px-2 py-1 rounded text-xs font-bold",
                                                            item.score >= 70 ? "bg-green-100 text-green-800" :
                                                                item.score >= 40 ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"
                                                        )}>
                                                            {item.score}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                                                        {formatCurrency(item.current_value)}
                                                    </td>
                                                    <td className={cn("px-6 py-4 whitespace-nowrap text-right text-sm font-medium",
                                                        item.pnl >= 0 ? "text-green-600" : "text-red-600"
                                                    )}>
                                                        {item.pnl >= 0 ? "+" : ""}{formatCurrency(item.pnl)} ({item.pnl_percent.toFixed(2)}%)
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
