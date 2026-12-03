import { testFeatureFlags } from "@/src/__tests__/fixtures/feature-flags";
import type { Session } from "next-auth";
import { ROUTES, type Route } from "@/src/components/layouts/routes";
import { applyNavigationFilters } from "./navigationFilters";
import type { NavigationFilterContext } from "./navigationFilters.types";

it.each([
  { flag: "langfuseTopics", enableExperimentalFeatures: true },
  { flag: "sessionViewV2", enableExperimentalFeatures: false },
] as const)(
  "keeps $flag hidden without opt-in",
  ({ flag, enableExperimentalFeatures }) => {
    const route: Route = {
      title: "Preview",
      href: "/preview",
      featureFlag: flag,
    };
    const context: NavigationFilterContext = {
      routerProjectId: undefined,
      routerOrganizationId: undefined,
      session: {
        user: { featureFlags: testFeatureFlags({ [flag]: false }) },
      } as Session,
      enableExperimentalFeatures,
      internalFeaturesEnabled: false,
      entitlements: [],
      uiCustomization: null,
      isLangfuseCloud: true,
      hasActiveCloudIncident: false,
      forceV3Experience: false,
    };
    expect(applyNavigationFilters([route], context, undefined)).toEqual([]);
    context.session!.user!.featureFlags[flag] = true;
    expect(applyNavigationFilters([route], context, undefined)).toEqual([
      route,
    ]);
  },
);

it.each([
  { forceV3Experience: true, visible: false },
  { forceV3Experience: false, visible: true },
])(
  "recovery visibility is $visible when forceV3Experience is $forceV3Experience",
  ({ forceV3Experience, visible }) => {
    const route = ROUTES.find(
      (route) => route.featureFlag === "v4BetaToggleVisible",
    )!;
    const context: NavigationFilterContext = {
      routerProjectId: "project-1",
      routerOrganizationId: undefined,
      session: {
        user: {
          canToggleV4: false,
          v4BetaEnabled: false,
          v4UpgradeUiAvailable: true,
          featureFlags: testFeatureFlags({}),
        },
        environment: { v4WriteMode: "dual" },
      } as Session,
      enableExperimentalFeatures: false,
      internalFeaturesEnabled: false,
      entitlements: [],
      uiCustomization: null,
      isLangfuseCloud: true,
      hasActiveCloudIncident: false,
      forceV3Experience,
    };

    expect(applyNavigationFilters([route], context, undefined)).toEqual(
      visible ? [route] : [],
    );

    context.routerProjectId = undefined;
    expect(applyNavigationFilters([route], context, undefined)).toEqual([]);
  },
);

it.each([
  { topicsEnabled: true, visible: true },
  { topicsEnabled: false, visible: false },
])(
  "shows the Topics entry only when the gate passes for the current project (allowlisted: $topicsEnabled)",
  ({ topicsEnabled, visible }) => {
    const route = ROUTES.find((route) => route.title === "Topics")!;
    const project = { id: "project-1", role: "VIEWER", topicsEnabled };
    const organization = {
      id: "org-1",
      role: "VIEWER",
      projects: [project],
    } as unknown as NonNullable<Session["user"]>["organizations"][number];
    const context: NavigationFilterContext = {
      routerProjectId: "project-1",
      routerOrganizationId: undefined,
      session: {
        user: {
          featureFlags: testFeatureFlags({ langfuseTopics: true }),
          organizations: [organization],
        },
      } as Session,
      enableExperimentalFeatures: false,
      internalFeaturesEnabled: false,
      entitlements: [],
      uiCustomization: null,
      isLangfuseCloud: true,
      hasActiveCloudIncident: false,
      forceV3Experience: false,
    };

    expect(applyNavigationFilters([route], context, organization)).toEqual(
      visible ? [route] : [],
    );
  },
);

it.each([
  { title: "프로젝트", role: "AI_GATEWAY", projects: [], visible: true },
  { title: "설정", role: "AI_GATEWAY", projects: [], visible: false },
  {
    title: "설정",
    role: "AI_GATEWAY",
    projects: [{ id: "project-1" }],
    visible: true,
  },
  { title: "설정", role: "NONE", projects: [], visible: true },
])(
  "shows $title to $role members with $projects.length projects: $visible",
  ({ title, role, projects, visible }) => {
    const route = ROUTES.find(
      (route) =>
        route.title === title && route.href.startsWith("/organization/"),
    )!;
    const organization = {
      id: "org-1",
      role,
      projects,
    } as unknown as NonNullable<Session["user"]>["organizations"][number];
    const context: NavigationFilterContext = {
      routerProjectId: undefined,
      routerOrganizationId: "org-1",
      session: {
        user: {
          featureFlags: testFeatureFlags({}),
          organizations: [organization],
        },
        environment: { aiGatewayDeployed: true },
      } as Session,
      enableExperimentalFeatures: false,
      internalFeaturesEnabled: false,
      entitlements: [],
      uiCustomization: null,
      isLangfuseCloud: false,
      hasActiveCloudIncident: false,
      forceV3Experience: false,
    };

    expect(applyNavigationFilters([route], context, organization)).toEqual(
      visible ? [route] : [],
    );
  },
);

it("hides the AI Gateway pages from the organization routes", () => {
  const organization = {
    id: "org-1",
    role: "OWNER",
    projects: [],
    featureFlags: testFeatureFlags({ aiGateway: true }),
  } as unknown as NonNullable<Session["user"]>["organizations"][number];
  const context: NavigationFilterContext = {
    routerProjectId: undefined,
    routerOrganizationId: "org-1",
    session: {
      user: {
        featureFlags: testFeatureFlags({}),
        organizations: [organization],
      },
      environment: { aiGatewayDeployed: true },
    } as Session,
    enableExperimentalFeatures: false,
    internalFeaturesEnabled: false,
    entitlements: [],
    uiCustomization: null,
    isLangfuseCloud: false,
    hasActiveCloudIncident: false,
    forceV3Experience: false,
  };

  expect(
    applyNavigationFilters(ROUTES, context, organization)
      .filter(
        (route) =>
          route.href.includes("[organizationId]") ||
          route.id === "gateway-ingestion-project",
      )
      .map((route) => route.title),
  ).toEqual(["프로젝트", "설정"]);
  expect(ROUTES.map((route) => route.title)).not.toContain("AI Gateway");
  expect(ROUTES.map((route) => route.title)).not.toContain("Book a call");
  expect(ROUTES.map((route) => route.title)).not.toContain("Support");
  expect(ROUTES.map((route) => route.title)).not.toContain("Skills");
  expect(ROUTES.map((route) => route.title)).not.toContain("알림");
  expect(ROUTES.map((route) => route.title)).not.toContain("시험해 보기");
});
