'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAlerts, createAlert } from '@/lib/api';
import { Navbar } from '@/components/ui/Navbar';
import { Loader2, Bell, Plus, Trash2 } from 'lucide-react';

export default function AlertsPage() {
    const queryClient = useQueryClient();
    const [symbol, setSymbol] = useState('');
    const [targetType, setTargetType] = useState('score'); // score | price
    const [targetValue, setTargetValue] = useState('');
    const [condition, setCondition] = useState('ABOVE');

    const { data: alerts, isLoading } = useQuery({
        queryKey: ['alerts'],
        queryFn: () => getAlerts(true)
    });

    const mutation = useMutation({
        mutationFn: createAlert,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['alerts'] });
            setSymbol('');
            setTargetValue('');
            alert("Alert created!");
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!symbol || !targetValue) return;

        mutation.mutate({
            symbol: symbol.toUpperCase(),
            target_score: targetType === 'score' ? parseFloat(targetValue) : undefined,
            target_price: targetType === 'price' ? parseFloat(targetValue) : undefined,
            condition
        });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main className="container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold mb-6 flex items-center">
                    <Bell className="mr-2" /> Real-time Alerts
                </h1>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Create Alert Form */}
                    <div className="bg-white p-6 rounded-lg shadow-sm border h-fit">
                        <h2 className="font-bold text-lg mb-4">Set New Alert</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Symbol</label>
                                <input
                                    type="text"
                                    value={symbol}
                                    onChange={(e) => setSymbol(e.target.value)}
                                    className="mt-1 w-full border rounded px-3 py-2"
                                    placeholder="e.g. TCS"
                                    required
                                />
                            </div>

                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className="block text-sm font-medium text-gray-700">Type</label>
                                    <select
                                        value={targetType}
                                        onChange={(e) => setTargetType(e.target.value)}
                                        className="mt-1 w-full border rounded px-3 py-2"
                                    >
                                        <option value="score">Conviction Score</option>
                                        <option value="price">Price</option>
                                    </select>
                                </div>
                                <div className="flex-1">
                                    <label className="block text-sm font-medium text-gray-700">Condition</label>
                                    <select
                                        value={condition}
                                        onChange={(e) => setCondition(e.target.value)}
                                        className="mt-1 w-full border rounded px-3 py-2"
                                    >
                                        <option value="ABOVE">Above</option>
                                        <option value="BELOW">Below</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Target Value</label>
                                <input
                                    type="number"
                                    value={targetValue}
                                    onChange={(e) => setTargetValue(e.target.value)}
                                    className="mt-1 w-full border rounded px-3 py-2"
                                    placeholder={targetType === 'score' ? "e.g. 80" : "e.g. 3500"}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={mutation.isPending}
                                className="w-full bg-primary text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex justify-center items-center"
                            >
                                {mutation.isPending ? <Loader2 className="animate-spin" /> : <><Plus size={16} className="mr-1" /> Create Alert</>}
                            </button>
                        </form>
                    </div>

                    {/* Active Alerts List */}
                    <div className="md:col-span-2">
                        <h2 className="font-bold text-lg mb-4">Active Alerts</h2>
                        {isLoading ? (
                            <Loader2 className="animate-spin text-primary" />
                        ) : (
                            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Symbol</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Condition</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Values</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {alerts?.map((alert: { id: number; symbol: string; condition: string; target_score?: number; target_price?: number }) => (
                                            <tr key={alert.id}>
                                                <td className="px-6 py-4 font-medium">{alert.symbol}</td>
                                                <td className="px-6 py-4 text-sm text-gray-500">
                                                    {alert.condition === 'ABOVE' ? 'Rise Above' : 'Drop Below'}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {alert.target_score ? (
                                                        <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">Score: {alert.target_score}</span>
                                                    ) : (
                                                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">Price: {alert.target_price}</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <span className="text-green-600 text-sm font-medium">Active</span>
                                                </td>
                                            </tr>
                                        ))}
                                        {!alerts?.length && (
                                            <tr>
                                                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                                                    No active alerts.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
