import { pageMetadata } from "@/lib/seo";
import PageStructuredData from "@/components/seo/PageStructuredData";
export const metadata = pageMetadata("/services/estimating-support");
import EstimatingLanding from "@/app/services/estimating-support/EstimatingLanding";


export default async function EstimatingSupportPage({ searchParams }: {
  searchParams: Promise<{ trade?: string | string[] }>;
}) {
  const { trade } = await searchParams;
  const entry = trade === "roofing" || trade === "takeoff" ? trade : "remote";
  return <><PageStructuredData path="/services/estimating-support" /><EstimatingLanding entry={entry} /></>;
}
