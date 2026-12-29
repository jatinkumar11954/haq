import type { Metadata } from "next";
import { HospitalDesk } from "@/components/hospital/HospitalDesk";

export const metadata: Metadata = {
  title: "Hospital TPA & Billing Desk | Haq",
  description: "Verify insurer rejections, check pre-admission room-rent deductions, and prepare proof-backed replies. Haq does not store your papers.",
};

export default function HospitalPage() {
  return <HospitalDesk />;
}
