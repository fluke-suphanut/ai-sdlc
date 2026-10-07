import type { Metadata } from "next";
import SearchClient from "./SearchClient";

export const metadata: Metadata = {
  title: "Search products | NovaTrend",
  description: "Find products in the NovaTrend catalog.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  return <SearchClient query={{
    q: first(params.q), category: first(params.category), collection: first(params.collection),
    sort: first(params.sort), page: first(params.page),
  }} />;
}
