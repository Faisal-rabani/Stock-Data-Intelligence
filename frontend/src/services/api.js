import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const api = axios.create( {
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
} );

// Request interceptor
api.interceptors.request.use(
    ( config ) => {
        console.log( `Making ${config.method.toUpperCase()} request to ${config.url}` );
        return config;
    },
    ( error ) => {
        return Promise.reject( error );
    }
);

// Response interceptor
api.interceptors.response.use(
    ( response ) => {
        return response;
    },
    ( error ) => {
        console.error( 'API Error:', error.response?.data || error.message );
        return Promise.reject( error );
    }
);

export const stockAPI = {
    // Get all companies
    getCompanies: async () => {
        try {
            const response = await api.get( '/companies' );
            return response.data;
        } catch ( error ) {
            throw new Error( error.response?.data?.error || 'Failed to fetch companies' );
        }
    },

    // Get stock data for a symbol
    getStockData: async ( symbol ) => {
        try {
            const response = await api.get( `/data/${symbol}` );
            return response.data;
        } catch ( error ) {
            throw new Error( error.response?.data?.error || `Failed to fetch data for ${symbol}` );
        }
    },

    // Get stock summary
    getStockSummary: async ( symbol ) => {
        try {
            const response = await api.get( `/summary/${symbol}` );
            return response.data;
        } catch ( error ) {
            throw new Error( error.response?.data?.error || `Failed to fetch summary for ${symbol}` );
        }
    },

    // Compare two stocks
    compareStocks: async ( symbol1, symbol2 ) => {
        try {
            const response = await api.get( `/compare?symbol1=${symbol1}&symbol2=${symbol2}` );
            return response.data;
        } catch ( error ) {
            throw new Error( error.response?.data?.error || 'Failed to compare stocks' );
        }
    },

    // Refresh data
    refreshData: async () => {
        try {
            const response = await api.post( '/refresh-data' );
            return response.data;
        } catch ( error ) {
            throw new Error( error.response?.data?.error || 'Failed to refresh data' );
        }
    },

    // Get top performers
    getTopPerformers: async ( days = 30 ) => {
        try {
            const response = await api.get( `/top-performers?days=${days}` );
            return response.data;
        } catch ( error ) {
            throw new Error( error.response?.data?.error || 'Failed to fetch top performers' );
        }
    },

    // Health check
    healthCheck: async () => {
        try {
            const response = await api.get( '/health' );
            return response.data;
        } catch ( error ) {
            throw new Error( 'API is not responding' );
        }
    }
};

export default api;