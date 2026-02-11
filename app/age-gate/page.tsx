import AgeGatePrompt from "./AgeGatePrompt";

const DEFAULT_NEXT_PATH = "/";

function normalizeNextPath(rawPath: string | undefined): string {
  if (!rawPath) {
    return DEFAULT_NEXT_PATH;
  }

  if (!rawPath.startsWith("/") || rawPath.startsWith("//")) {
    return DEFAULT_NEXT_PATH;
  }

  if (rawPath.startsWith("/age-gate")) {
    return DEFAULT_NEXT_PATH;
  }

  return rawPath;
}

type AgeGatePageProps = {
  searchParams?: Promise<{ next?: string }>;
};

export default async function AgeGatePage({ searchParams }: AgeGatePageProps) {
  const params = (await searchParams) ?? {};
  const nextPath = normalizeNextPath(params.next);

  return <AgeGatePrompt nextPath={nextPath} />;
}
