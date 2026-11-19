import type { Metadata } from "next";
import { CreditUsage } from "@/components/credit-usage";
import { AuthGate } from "@/components/AuthGate";

export const metadata: Metadata = { title: "Credit usage", description: "Review your Indic dub studio credit activity." };
export default function CreditUsagePage() { return <AuthGate><CreditUsage /></AuthGate>; }
