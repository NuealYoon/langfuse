import {
  type CloudRegionName,
  isRegionProduction,
} from "@/src/features/organizations/cloudRegions";

/**
 * Every region serves the same sign-in page, and the sign-in page is reached
 * with a `targetPath` query from shared traces. Google therefore sees many
 * URLs for one page and picks one of them; the canonical names that one page
 * so the choice is not left to the crawler.
 */
const CANONICAL_CLOUD_ORIGIN = "https://cloud.langfuse.com";

type PageMetadata = {
  title: string;
  description?: string;
  canonicalUrl?: string;
};

const cloudAuthPages: Record<string, PageMetadata> = {
  "/auth/sign-in": {
    title: "로그인 | Langfuse Cloud",
    description:
      "Langfuse Cloud에 로그인합니다. 에이전트를 평가하고 관찰하는 오픈소스 플랫폼입니다. EU, US, Japan, HIPAA 지역에서 쓸 수 있습니다.",
  },
  "/auth/sign-up": {
    title: "회원 가입 | Langfuse Cloud",
    description:
      "무료 Langfuse Cloud 계정을 만듭니다. 신용카드가 필요 없습니다. LLM 앱을 추적하고 평가하며 Prompt를 관리합니다.",
  },
};

const selfHostedAuthPages: Record<string, PageMetadata> = {
  "/auth/sign-in": {
    title: "로그인 | Langfuse",
    description:
      "Langfuse에 로그인합니다. 에이전트를 평가하고 관찰하는 오픈소스 플랫폼입니다.",
  },
  "/auth/sign-up": {
    title: "회원 가입 | Langfuse",
    description: "Langfuse 계정을 만듭니다.",
  },
};

// Reached from e-mail links, not from search, so no region-specific copy.
// ResetPasswordPage swaps in "Set password" after hydration when the session
// shows the user has no password yet; that cannot be known from the route.
const passwordPages: Record<string, PageMetadata> = {
  "/auth/reset-password": {
    title: "비밀번호 다시 정하기 | Langfuse",
    description: "Langfuse 계정의 비밀번호를 다시 정합니다.",
  },
  "/auth/setup-password": {
    title: "비밀번호 정하기 | Langfuse",
    description: "Langfuse 계정의 비밀번호를 정합니다.",
  },
};

const defaultMetadata: PageMetadata = { title: "Langfuse" };

/**
 * Metadata that must be in the server-rendered HTML. Pages own their own
 * `<Head>`, but the auth pages render behind the session gate and never reach
 * the server response, so crawlers only see what is emitted here.
 *
 * `pathname` is the Next.js route (no query string), which is what makes the
 * canonical drop `?targetPath=`.
 */
export function getPageMetadata(
  pathname: string,
  region: CloudRegionName | undefined,
): PageMetadata {
  if (!region) {
    return (
      selfHostedAuthPages[pathname] ??
      passwordPages[pathname] ??
      defaultMetadata
    );
  }

  const metadata = cloudAuthPages[pathname] ?? passwordPages[pathname];
  if (!metadata) return defaultMetadata;

  // Staging and dev share the page but must not point Google at production.
  if (!isRegionProduction(region)) return metadata;

  return { ...metadata, canonicalUrl: `${CANONICAL_CLOUD_ORIGIN}${pathname}` };
}
