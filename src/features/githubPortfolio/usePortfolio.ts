import { useEffect, useState } from "react";
import { getPublicPortfolioProjects } from "./services/githubPortfolioApi";
import type { PublicPortfolioProject } from "./types";

export function usePortfolio() {
  const [portfolio, setPortfolio] = useState<PublicPortfolioProject[]>([]);
  const [loadingPortfolio, setLoading] = useState(true);
  const [portfolioError, setError] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const items: PublicPortfolioProject[] = [];
      for (let page = 1; ; page++) {
        const result = await getPublicPortfolioProjects(
          page,
          100,
          controller.signal,
        );
        items.push(...result.projects);
        if (page >= result.pagination.totalPages) break;
      }
      if (!controller.signal.aborted) setPortfolio(items);
    }
    void load()
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [version]);
  return {
    portfolio,
    loadingPortfolio,
    portfolioError,
    retry: () => {
      setLoading(true);
      setError(false);
      setVersion((v) => v + 1);
    },
  };
}
