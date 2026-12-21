"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="panel" role="alert">
      <h2>Something went wrong</h2>
      <p>Please try again.</p>
      <button onClick={reset}>Try again</button>
    </div>
  );
}
