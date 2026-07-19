import { Agent, fetch as undiciFetch, type RequestInit as UndiciRequestInit } from 'undici';

/** Longer connect timeout — default undici 10s is too aggressive on flaky networks. */
const agent = new Agent({
  connectTimeout: 30_000,
  headersTimeout: 60_000,
  bodyTimeout: 60_000,
});

/**
 * Custom fetch for Supabase client: longer timeouts + clearer errors.
 */
export async function supabaseFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  try {
    const opts = {
      ...(init as UndiciRequestInit | undefined),
      dispatcher: agent,
    };
    const res = await undiciFetch(input as Parameters<typeof undiciFetch>[0], opts);
    return res as unknown as Response;
  } catch (err) {
    const cause =
      err && typeof err === 'object' && 'cause' in err
        ? (err as { cause?: unknown }).cause
        : undefined;
    const code =
      cause && typeof cause === 'object' && 'code' in cause
        ? String((cause as { code?: string }).code)
        : '';
    const detail =
      cause instanceof Error
        ? cause.message
        : code || (err instanceof Error ? err.message : 'network error');
    const wrapped = new TypeError(
      `Supabase unreachable (${detail}). Check internet/VPN or that the project is not paused.`,
    );
    (wrapped as Error & { cause?: unknown }).cause = cause ?? err;
    throw wrapped;
  }
}
