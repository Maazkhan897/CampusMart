"use client";
export default function GlobalError({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <h1>CampusMart is temporarily unavailable</h1>
        <button onClick={reset}>Try again</button>
      </body>
    </html>
  );
}
