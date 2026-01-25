"use client";

import { FableReader } from "@/components/fables/FableReader";
import { use } from "react";

interface FablePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function FablePage({ params }: FablePageProps) {
  const { slug } = use(params);
  
  return <FableReader slug={slug} />;
}




