import axios from 'axios';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
});

export const getStocks = async () => {
    const response = await api.get('/stocks/');
    return response.data;
};

export const getStockDetail = async (symbol: string) => {
    const response = await api.get(`/stocks/${symbol}`);
    return response.data;
};

export const getMarketOverview = async () => {
    const response = await api.get('/market/overview');
    return response.data;
};

export const runBacktest = async (symbol: string) => {
    const response = await api.get(`/backtest/${symbol}`);
    return response.data;
}

export const analyzePortfolio = async (holdings: { symbol: string; quantity: number; avg_price: number }[]) => {
    const response = await api.post('/portfolio/analyze', holdings);
    return response.data;
};

export const getOptionsData = async (symbol: string) => {
    const response = await api.get(`/options/${symbol}`);
    return response.data;
};

export const createAlert = async (alert: { symbol: string; target_score?: number; target_price?: number; condition: string }) => {
    const response = await api.post('/alerts/', alert);
    return response.data;
};

export const getAlerts = async (activeOnly = true) => {
    const response = await api.get('/alerts/', { params: { active_only: activeOnly } });
    return response.data;
};

export const getEarningsPrediction = async (symbol: string) => {
    const response = await api.get(`/earnings/predict/${symbol}`);
    return response.data;
};

export default api;
