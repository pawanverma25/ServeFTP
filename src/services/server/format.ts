export function amount(n: number) {
  const i = Math.min(3, Math.floor(Math.log2(Math.max(1, n)) / 10));
  return (n / 1024 ** i).toFixed(i ? 1 : 0) + " " + ["B", "KB", "MB", "GB"][i];
}
