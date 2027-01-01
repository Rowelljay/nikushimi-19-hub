"use client";

import { useRouter } from "next/navigation";
import { startTransition, useOptimistic } from "react";

// Keep native Link behavior for new tabs and modified clicks. On an in-page
// navigation, show the destination until the router commits or cancels it.
export function useStudioTab(current: string) {
  const router = useRouter();
  const [selected, select] = useOptimistic(current);

  function navigate(href: string) {
    return (event: { preventDefault(): void }) => {
      if (href === current && selected === current) return;
      event.preventDefault();
      if (href === selected) return;
      startTransition(() => {
        select(href);
        router.push(href, { scroll: false });
      });
    };
  }

  return { selected, navigate };
}
