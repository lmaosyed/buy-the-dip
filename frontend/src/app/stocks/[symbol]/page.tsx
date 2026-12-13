"use client";

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getStockDetail } from '@/lib/api';
import { Sidebar } from '@/components/ui/Sidebar';
import { Navbar } from '@/components/ui/Navbar';
import { ArrowLeft, TrendingUp, TrendingDown, Activity, BarChart2, DollarSign } from 'lucide-react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar
} from 'recharts';

export default function StockDetailPage() {
    const [period, setPeriod] = useState('3M');
    const params = useParams<{ symbol: string }>();
    const { data: stock, isLoading, error } = useQuery({
        queryKey: ['stock', params.symbol],
        queryFn: () => getStockDetail(params.symbol),
    });

    if (isLoading) {
        return (
            <div className="flex h-screen bg-[#F8F9FD] items-center justify-center">
                <div className="animate-pulse flex flex-col items-center">
                    <div className="h-12 w-12 bg-pastel-purple/20 rounded-full mb-4"></div>
                    <div className="h-4 w-32 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    if (error || !stock) {
        return (
            <div className="flex h-screen bg-[#F8F9FD] items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800">Stock Not Found</h2>
                    <Link href="/" className="text-pastel-purple hover:underline mt-4 inline-block">Back to Dashboard</Link>
                </div>
            </div>
        );
    }

    const isPositive = (stock.price?.change_percent || 0) >= 0;

    // Prepare chart data
    const chartData = stock.history?.slice(-({ '1M': 30, '3M': 90, '6M': 180, '1Y': 365 }[period] ?? 90)).map((point: { date: string; close: number; volume: number }) => ({
        date: new Date(point.date).toLocaleDateString(),
        price: point.close,
        volume: point.volume
    })) || [];

    return (
        <div className="flex h-screen bg-[#F8F9FD] font-sans text-gray-900 overflow-hidden">
            <Sidebar />

            <div className="flex-1 flex flex-col h-screen overflow-hidden">
                <Navbar />

                <main className="flex-1 overflow-y-auto px-8 pb-8">
                    <div className="max-w-7xl mx-auto space-y-8">

                        {/* Header / Back */}
                        <div className="flex items-center space-x-4">
                            <Link href="/" className="p-2 bg-white rounded-xl text-gray-400 hover:text-gray-800 transition-colors shadow-sm">
                                <ArrowLeft size={20} />
                            </Link>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">{stock.name}</h1>
                                <div className="flex items-center space-x-2 text-sm text-gray-500 font-medium">
                                    <span className="bg-gray-100 px-2 py-0.5 rounded text-xs font-bold">{stock.symbol}</span>
                                    <span>•</span>
                                    <span>{stock.sector}</span>
                                </div>
                            </div>
                            <div className="ml-auto text-right">
                                <div className="text-3xl font-bold tracking-tight">₹{stock.price?.close?.toFixed(2)}</div>
                                <div className={`flex items-center justify-end space-x-1 text-sm font-bold ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                                    {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                                    <span>{Math.abs(stock.price?.change_percent || 0).toFixed(2)}%</span>
                                </div>
                            </div>
                        </div>

                        {/* Main Content Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                            {/* Left Column: Charts */}
                            <div className="lg:col-span-2 space-y-8">
                                {/* Price Chart */}
                                <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100">
                                    <div className="flex justify-between items-center mb-6">
                                        <h3 className="text-lg font-bold text-gray-800">Price History</h3>
                                        <div className="flex space-x-2">
                                            {['1M', '3M', '6M', '1Y'].map((option) => (
                                                <button key={option} onClick={() => setPeriod(option)} aria-pressed={period === option} className="px-3 py-1 rounded-lg text-xs font-bold text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors">
                                                    {option}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="h-[350px] w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={chartData}>
                                                <defs>
                                                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.1} />
                                                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                                <XAxis dataKey="date" hide />
                                                <YAxis domain={['auto', 'auto']} orientation="right" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                                                <Tooltip
                                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                                />
                                                <Area type="monotone" dataKey="price" stroke="#8B5CF6" strokeWidth={3} fillOpacity={1} fill="url(#colorPrice)" />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Technicals Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* RSI Card */}
                                    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                                        <div className="flex items-center justify-between mb-2">
                                            <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wide">RSI (14)</h4>
                                            <Activity size={18} className="text-pastel-purple" />
                                        </div>
                                        <div className="text-2xl font-bold mb-1">{stock.technicals?.rsi?.toFixed(2) || 'N/A'}</div>
                                        <p className="text-xs text-gray-400">
                                            {stock.technicals?.rsi > 70 ? 'Overbought' : stock.technicals?.rsi < 30 ? 'Oversold' : 'Neutral'}
                                        </p>
                                    </div>
                                    {/* MACD Card */}
                                    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                                        <div className="flex items-center justify-between mb-2">
                                            <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wide">MACD</h4>
                                            <BarChart2 size={18} className="text-pastel-green" />
                                        </div>
                                        <div className="flex items-end space-x-2">
                                            <div className="text-2xl font-bold mb-1">{stock.technicals?.macd?.toFixed(2) || 'N/A'}</div>
                                            <div className={`text-sm font-bold mb-2 ${stock.technicals?.macd > stock.technicals?.macd_signal ? 'text-green-500' : 'text-red-500'}`}>
                                                {stock.technicals?.macd > stock.technicals?.macd_signal ? 'Bullish' : 'Bearish'}
                                            </div>
                                        </div>
                                        <p className="text-xs text-gray-400">Signal: {stock.technicals?.macd_signal?.toFixed(2)}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Score & Details */}
                            <div className="space-y-8">
                                {/* Score Card */}
                                <div className="bg-gradient-to-br from-pastel-purple to-purple-600 rounded-[32px] p-8 text-white relative overflow-hidden shadow-xl shadow-purple-500/20">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-xl"></div>

                                    <h3 className="text-purple-100 font-bold mb-1 text-sm uppercase tracking-wide">Conviction Score</h3>
                                    <div className="text-6xl font-extrabold tracking-tight mb-4">{stock.score?.final_score || 0}</div>

                                    <div className="space-y-3">
                                        {(['fundamental', 'technical', 'sentiment', 'institutional', 'macro'] as const).map(key => (
                                            <div key={key} className="flex justify-between text-sm">
                                                <span className="capitalize text-purple-100">{key}</span>
                                                <span>{stock.score?.[`${key}_score`] == null ? 'Unavailable' : `${Number(stock.score[`${key}_score`]).toFixed(1)}/100`}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Key Stats */}
                                <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100">
                                    <h3 className="text-lg font-bold text-gray-800 mb-6">Key Statistics</h3>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                            <span className="text-gray-400 text-sm">Open</span>
                                            <span className="font-bold">₹{stock.price?.open.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                            <span className="text-gray-400 text-sm">High</span>
                                            <span className="font-bold">₹{stock.price?.high.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                            <span className="text-gray-400 text-sm">Low</span>
                                            <span className="font-bold">₹{stock.price?.low.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                            <span className="text-gray-400 text-sm">Volume</span>
                                            <span className="font-bold">{stock.price?.volume.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                            <span className="text-gray-400 text-sm">SMA 50</span>
                                            <span className="font-bold">₹{stock.technicals?.sma_50?.toFixed(2) || '-'}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2">
                                            <span className="text-gray-400 text-sm">SMA 200</span>
                                            <span className="font-bold">₹{stock.technicals?.sma_200?.toFixed(2) || '-'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
