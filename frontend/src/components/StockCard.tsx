import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface StockCardProps {
    symbol: string;
    name: string;
    price: number;
    change: number;
    score: number;
    variant?: 'colorful' | 'minimal';
    colorTheme?: 'green' | 'purple' | 'yellow' | 'pink' | 'blue';
}

export function StockCard({
    symbol,
    name,
    price,
    change,
    score,
    variant = 'colorful',
    colorTheme = 'green'
}: StockCardProps) {
    const isPositive = change >= 0;

    const colorStyles = {
        green: "bg-gradient-to-br from-[#d1fae5] to-[#10B981] text-green-900",
        purple: "bg-gradient-to-br from-[#f3e8ff] to-[#c084fc] text-purple-900",
        yellow: "bg-gradient-to-br from-[#fef3c7] to-[#fbbf24] text-yellow-900",
        pink: "bg-gradient-to-br from-[#fce7f3] to-[#f472b6] text-pink-900",
        blue: "bg-gradient-to-br from-[#dbeafe] to-[#60a5fa] text-blue-900",
    };

    const gradientText = {
        green: "text-[#065f46]",
        purple: "text-[#6b21a8]",
        yellow: "text-[#92400e]",
        pink: "text-[#9d174d]",
        blue: "text-[#1e40af]",
    }

    if (variant === 'colorful') {
        return (
            <Link href={`/stocks/${symbol}`} className="block h-full">
                <div className={cn(
                    "rounded-[32px] p-6 relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer group h-full flex flex-col justify-between",
                    colorStyles[colorTheme]
                )}>
                    {/* Background Blur Circle */}
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/20 rounded-full blur-2xl group-hover:bg-white/30 transition-colors"></div>

                    <div className="flex justify-between items-start mb-6 relative z-10">
                        <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 rounded-full bg-white/40 backdrop-blur-md flex items-center justify-center shadow-sm">
                                <span className={cn("font-bold text-xl", gradientText[colorTheme])}>{symbol[0]}</span>
                            </div>
                            <div>
                                <h3 className="font-bold text-lg leading-tight">{name.split(' ')[0]}</h3>
                                <p className="text-xs opacity-70 font-semibold uppercase tracking-wider">{symbol}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="text-[10px] font-bold opacity-60 uppercase tracking-widest">SCORE</span>
                            <div className="font-bold text-xl">{score}</div>
                        </div>
                    </div>

                    <div className="flex justify-between items-end relative z-10">
                        <div>
                            <p className="text-xs opacity-70 font-bold mb-1 uppercase tracking-wide">Current Value</p>
                            <h4 className="text-3xl font-extrabold tracking-tight">₹{price.toFixed(2)}</h4>
                        </div>
                    </div>

                    {/* Graph Area */}
                    <div className="mt-4 h-10 w-full flex items-center justify-between">
                        {/* Fake Mini Chart */}
                        <svg className="w-2/3 h-full overflow-visible" viewBox="0 0 100 40" preserveAspectRatio="none">
                            <path d="M0,35 Q20,35 30,20 T60,25 T100,5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="opacity-60" />
                        </svg>

                        <div className={cn(
                            "flex items-center space-x-1 px-2 py-1.5 rounded-xl text-xs font-bold bg-white/30 backdrop-blur-md shadow-sm ml-2",
                            isPositive ? "text-inherit" : "text-red-900 bg-red-100/30"
                        )}>
                            {isPositive ? <ArrowUpRight size={14} strokeWidth={3} /> : <ArrowDownRight size={14} strokeWidth={3} />}
                            <span>{Math.abs(change).toFixed(2)}%</span>
                        </div>
                    </div>
                </div>
            </Link>
        );
    }

    // Minimal Variant for lists
    return (
        <Link href={`/stocks/${symbol}`} className="block">
            <div className="flex items-center justify-between p-4 bg-white rounded-2xl hover:shadow-lg hover:shadow-gray-100 transition-all cursor-pointer group border border-transparent hover:border-gray-100">
                <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center group-hover:bg-pastel-purple/10 transition-colors text-gray-400 group-hover:text-pastel-purple">
                        {/* Fallback Icon */}
                        <span className="font-bold text-lg">{symbol[0]}</span>
                    </div>
                    <div>
                        <h4 className="font-bold text-gray-800 text-base">{name}</h4>
                        <div className="flex items-center space-x-2 text-xs font-medium text-gray-400">
                            <span>{symbol}</span>
                            <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                            <span>High Volatility</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center space-x-6">
                    {/* Sparkline Placeholder */}
                    <div className="w-24 h-10 hidden md:block opacity-50">
                        <svg className={cn("w-full h-full", isPositive ? "text-green-500" : "text-red-500")} viewBox="0 0 100 40" preserveAspectRatio="none">
                            <path d="M0,30 Q25,10 50,25 T100,5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            <path d="M0,30 Q25,10 50,25 T100,5 V40 H0 Z" fill="currentColor" className="opacity-10" stroke="none" />
                        </svg>
                    </div>

                    <div className="text-right min-w-[80px]">
                        <p className="font-bold text-gray-900 text-lg">₹{price.toFixed(2)}</p>
                        <span className={cn("text-xs font-bold flex items-center justify-end", isPositive ? "text-green-500" : "text-red-500")}>
                            {isPositive ? "+" : ""}{change}%
                        </span>
                    </div>

                    <div className="p-2 bg-gray-50 rounded-xl text-gray-400 group-hover:text-pastel-purple group-hover:bg-pastel-purple/10 transition-colors">
                        <ArrowUpRight size={20} className="transform rotate-45 group-hover:rotate-0 transition-transform" />
                    </div>
                </div>
            </div>
        </Link>
    );
}
