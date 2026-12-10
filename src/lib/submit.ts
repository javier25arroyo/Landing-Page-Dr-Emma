export async function submitRequest(
  endpoint: string,
  data: Record<string, string>,
  fetchFn: typeof fetch = fetch,
  timeoutMs = 15000,
): Promise<boolean> {
  try {
    const response = await fetchFn(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) {
      await response.body?.cancel().catch(() => {});
      return false;
    }
    const body = await response.json().catch(() => null);
    return body?.success !== false && body?.success !== 'false';
  } catch {
    return false;
  }
}
