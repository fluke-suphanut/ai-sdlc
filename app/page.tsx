import { connection } from "next/server";
import { getStorefront } from "../lib/catalog";
import HomeClient from "./HomeClient";

export default async function Home() {
  await connection();
  return <HomeClient data={getStorefront()} />;
}
