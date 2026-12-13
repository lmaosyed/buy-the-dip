'use client';

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { formatCurrency } from '@/lib/utils';

export function StockChart({ data }: { data: { date: string; close: number }[] }) {
    if (!data || data.length === 0) return <div>No chart data available</div>;

    return (
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                    dataKey="date"
                    tickFormatter={(str) => {
                        const date = new Date(str);
                        return `${date.getDate()}/${date.getMonth() + 1}`;
          }}
                tick={{ fontSize: 12 }}
        />
                <YAxis
                    domain={['auto', 'auto']}
                    tickFormatter={(val) => `₹${val}`}
                tick={{ fontSize: 12 }}
                width={60}
        />
                <Tooltip
                    formatter={(value) => [formatCurrency(Number(value ?? 0)), 'Price']}
                    labelFormatter={(label) => new Date(label).toDateString()}
                />
                <Line
                    type="monotone"
                    dataKey="close"
                    stroke="#1E40AF"
                    strokeWidth={2}
                    dot={false}
                />
            </LineChart>
        </ResponsiveContainer>
    );
}
