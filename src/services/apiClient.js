/**
 * API Client Abstraction
 * Prepared for future Python (FastAPI / Django) + MySQL REST backend integration.
 * Currently operates in simulated frontend-only mode when VITE_API_BASE_URL is unset.
 */
export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || '',
  useMock: !import.meta.env.VITE_API_BASE_URL,
};

export async function mockRequest(resolver, { delayMs = 180 } = {}) {
  await new Promise((resolve) => setTimeout(resolve, delayMs));
  const data = typeof resolver === 'function' ? resolver() : resolver;
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    data,
  };
}

export async function apiRequest(endpoint, { method = 'GET', body, mockResolver, delayMs = 200 } = {}) {
  if (API_CONFIG.useMock && mockResolver) {
    return mockRequest(mockResolver, { delayMs });
  }

  const response = await fetch(`${API_CONFIG.baseUrl}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    throw new Error(`API Error ${response.status}: ${response.statusText}`);
  }
  return response.json();
}
