"use client";

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    LayoutDashboard,
    PieChart,
    TrendingUp,
    Search,
    CreditCard,
    FileText,
    BookOpen,
    LogOut,
    Menu,
    X
} from 'lucide-react';
import { cn } from '@/lib/utils';

const sidebarItems = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/' },
    { name: 'Stock Screener', icon: TrendingUp, href: '/screener' },
    { name: 'Portfolio', icon: PieChart, href: '/portfolio' },
    { name: 'Alerts', icon: Search, href: '/alerts' },
];

export function Sidebar() {
    const [isOpen, setIsOpen] = useState(true);
    const pathname = usePathname();

    return (
        <>
            <button
                className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-md shadow-md"
                aria-label="Toggle navigation"
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <motion.aside
                initial={{ x: -250 }}
                animate={{ x: isOpen ? 0 : -250 }}
                transition={{ duration: 0.3 }}
                className={cn(
                    "fixed lg:static top-0 left-0 z-40 h-screen w-64 bg-white border-r border-gray-100 flex flex-col transition-all duration-300 shadow-sm",
                    !isOpen && "hidden lg:flex lg:w-0 lg:p-0 lg:overflow-hidden"
                )}
            >
                <div className="p-6">
                    <h1 className="text-2xl font-bold text-gray-800 tracking-tight">BuyTheDip</h1>
                    <p className="text-xs text-gray-400 mt-1 font-medium">Equity Intelligence</p>
                </div>

                <div className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
                    <p className="px-4 text-xs font-semibold text-gray-400 uppercase mb-3 tracking-wider">User Panel</p>
                    {sidebarItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link key={item.name} href={item.href}>
                                <div
                                    className={cn(
                                        "flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all duration-200 group mb-1",
                                        isActive
                                            ? "bg-pastel-purple text-white shadow-lg shadow-pastel-purple/30"
                                            : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                                    )}
                                >
                                    <item.icon size={20} className={cn(isActive ? "text-white" : "text-gray-400 group-hover:text-gray-600")} />
                                    <span className="font-medium text-sm">{item.name}</span>
                                </div>
                            </Link>
                        );
                    })}
                </div>

                <div className="p-4 mt-auto">
                    <div className="bg-gradient-to-br from-[#ecfdf5] to-[#d1fae5] p-5 rounded-3xl mb-4 relative overflow-hidden">
                        {/* Decor */}
                        <div className="absolute top-0 right-0 w-16 h-16 bg-pastel-green/10 rounded-full -mr-8 -mt-8"></div>

                        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center mb-3 shadow-sm text-lg">
                            💡
                        </div>
                        <p className="text-sm text-gray-800 font-bold mb-1">Thoughts Time</p>
                        <p className="text-xs text-gray-600 leading-relaxed font-medium opacity-80">
                            If you aren&apos;t willing to own a stock for 10 years, don&apos;t even think about owning it for 10 minutes.
                        </p>
                    </div>

                    <p className="px-4 text-xs text-gray-500">Local research demo · no trading execution</p>
                </div>
            </motion.aside>
        </>
    );
}
