"use client";
import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

export function Navbar() {
    const [symbol, setSymbol] = useState('');
    const router = useRouter();
    function search(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (symbol.trim()) router.push(`/stocks/${encodeURIComponent(symbol.trim().toUpperCase())}`);
    }
    return (
        <header className="px-8 py-6 flex flex-wrap gap-4 items-center justify-between">
            <div>
                <Link href="/" className="text-2xl font-bold text-gray-800">Equity Research</Link>
                <p className="text-xs text-gray-500 mt-1">DEMO symbols contain synthetic prices and scores.</p>
            </div>
            <form onSubmit={search} className="flex items-center gap-2">
                <input aria-label="Stock symbol" value={symbol} onChange={event => setSymbol(event.target.value)}
                    placeholder="Symbol, e.g. DEMO1" className="w-56 rounded-xl p-3 text-sm border bg-white" />
                <button aria-label="Find stock" className="p-3 bg-white rounded-xl border"><Search size={20}/></button>
            </form>
        </header>
    );
}
