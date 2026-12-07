/**
 * Local API client for the post-quantum auditor.
 * The helpers keep the fetch and the display logic in one place.
 */

export const API_BASE = "http://127.0.0.1:8795";

export async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}

export function formatUsd(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export function shortenAddress(address: string): string {
  const value = address.trim();

  if (value.length <= 16) {
    return value;
  }

  return `${value.slice(0, 8)}…${value.slice(-8)}`;
}
