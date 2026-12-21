"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
export default function Suggestions({
  query,
  onSelect,
}: {
  query: string;
  onSelect: () => void;
}) {
  const [items, setItems] = useState<{ id: number; title: string }[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch("/api/products?q=" + encodeURIComponent(query), {
        signal: controller.signal,
      })
        .then((response) => response.json())
        .then((data) => setItems(data.items?.slice(0, 5) ?? []))
        .catch(() => {});
    }, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);
  return (
    items.length > 0 && (
      <div className="suggestions">
        {items.map((item) => (
          <Link key={item.id} href={"/products/" + item.id} onClick={onSelect}>
            {item.title}
          </Link>
        ))}
      </div>
    )
  );
}
