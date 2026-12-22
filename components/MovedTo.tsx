"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Moves the visitor to another page of the site without a page load, so what the site knows about the visit is kept. */
export default function MovedTo({ href }: { href: string }) {
  const router = useRouter();
  useEffect(() => {
    router.replace(href + window.location.search); // keeps gclid for the ads tag
  }, [router, href]);
  return null;
}
