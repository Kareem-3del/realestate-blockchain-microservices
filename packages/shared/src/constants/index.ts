export const NETWORKS = {
  SEPOLIA: {
    chainId: 11155111,
    name: 'Sepolia',
    rpcUrl: process.env.SEPOLIA_RPC_URL || '',
    blockExplorer: 'https://sepolia.etherscan.io',
  },
  LOCALHOST: {
    chainId: 31337,
    name: 'Localhost',
    rpcUrl: 'http://127.0.0.1:8545',
    blockExplorer: '',
  },
};

export const TOKEN_DECIMALS = 18;

export const GAS_LIMITS = {
  DEPLOY_CONTRACT: 5000000,
  MINT_TOKENS: 200000,
  TRANSFER: 100000,
};

export const API_ROUTES = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    WALLET_AUTH: '/auth/wallet',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
  },
  USERS: {
    BASE: '/users',
    ME: '/users/me',
    BY_ID: (id: string) => `/users/${id}`,
  },
  PROPERTIES: {
    BASE: '/properties',
    BY_ID: (id: string) => `/properties/${id}`,
    TOKENIZE: (id: string) => `/properties/${id}/tokenize`,
    MARKETPLACE: '/properties/marketplace',
  },
  TRANSACTIONS: {
    BASE: '/transactions',
    BY_ID: (id: string) => `/transactions/${id}`,
    BY_USER: (userId: string) => `/transactions/user/${userId}`,
    BY_PROPERTY: (propertyId: string) => `/transactions/property/${propertyId}`,
  },
};

export const TRANSACTION_CONFIRMATIONS = 2;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};
