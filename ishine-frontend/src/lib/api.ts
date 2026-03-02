/**
 * Universal Fetch Wrapper
 * Ensures every fetch to the API checks if the response is JSON.
 * Returns an empty object or array instead of crashing on non-JSON content like HTML.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function safeFetch<T = any>(url: string, options?: RequestInit): Promise<T> {
    try {
        const res = await fetch(url, options);

        const contentType = res.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            console.warn(`Non-JSON response from ${url}:`, contentType);
            // Return empty object/array based on typical expected structure or just an empty object as a safe default
            return {} as T;
        }

        return await res.json();
    } catch (error) {
        console.error(`Fetch error for ${url}:`, error);
        return {} as T;
    }
}
