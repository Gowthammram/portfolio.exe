import { Suspense } from "react";
import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { DEFAULT_PORTFOLIO_CONTENT } from "@/lib/content/defaults";
import { getPublishedPortfolioContent } from "@/lib/content/repository";

async function DynamicPortfolioLoader() {
  const { content, theme, animation } = await getPublishedPortfolioContent();

  return (
    <PortfolioView content={content} theme={theme} animation={animation} />
  );
}

export default function Home() {
  return (
    <Suspense fallback={<PortfolioView content={DEFAULT_PORTFOLIO_CONTENT} />}>
      <DynamicPortfolioLoader />
    </Suspense>
  );
}
