"use client";

import { Breadcrumbs, Link, Typography } from "@mui/material";
import { usePathname, useRouter } from "next/navigation";

import { hasAdminRights } from "@/src/lib/application/shared/authTypes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useOptionalDashboardAdminUserContext } from "@/src/app/features/Dashboard/Admin/DashboardAdminUser/store/Provider";

const isObjectId = (segment: string) => /^[0-9a-fA-F]{24}$/.test(segment);

const DashboardBreadcrumbs = () => {
  const router = useRouter();
  const pathname = usePathname();
  const {
    store: {
      state: {
        auth: { user },
      },
    },
  } = useApplicationContext();

  const userContext = useOptionalDashboardAdminUserContext();
  const isAdmin = hasAdminRights(user);

  const pathSegments = pathname.split("/").filter((segment) => segment !== "");

  const handleClick = (
    event: React.MouseEvent<HTMLAnchorElement, MouseEvent>,
    path: string,
  ) => {
    event.preventDefault();
    router.push(path);
  };

  const getBreadcrumbLabel = (
    segment: string,
    index: number,
    segments: string[],
  ): string => {
    if (
      isObjectId(segment) &&
      userContext?.store.state.user &&
      segments[index - 1] === "users"
    ) {
      const detailUser = userContext.store.state.user;
      return `${detailUser.name.givenName} ${detailUser.name.familyName}`.trim();
    }

    if (!isAdmin && segment === "users") {
      return "";
    }

    if (segment === "admin") {
      return "";
    }

    return segment
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const buildBreadcrumbs = () => {
    let currentPath = "";

    return pathSegments.map((segment, index) => {
      // Always accumulate path so skipped segments (e.g. "admin") stay in the URL
      currentPath += `/${segment}`;

      if (segment === "admin" || (!isAdmin && segment === "users")) {
        return undefined;
      }

      const isLast = index === pathSegments.length - 1;
      const label = getBreadcrumbLabel(segment, index, pathSegments);
      if (!label) {
        return undefined;
      }

      return {
        label,
        path: currentPath,
        isLast,
      };
    });
  };

  const breadcrumbs = buildBreadcrumbs().filter(
    (crumb): crumb is { label: string; path: string; isLast: boolean } =>
      crumb !== undefined,
  );

  if (breadcrumbs.length === 0) {
    return null;
  }

  return (
    <Breadcrumbs aria-label="breadcrumb">
      {breadcrumbs.map((crumb, index) => {
        if (crumb.isLast) {
          return (
            <Typography
              key={`${crumb.path}-${index}`}
              variant="body1"
              sx={{ color: "text.primary" }}
            >
              {crumb.label}
            </Typography>
          );
        }

        return (
          <Link
            key={`${crumb.path}-${index}`}
            component="a"
            variant="body1"
            underline="hover"
            color="inherit"
            onClick={(e) => handleClick(e, crumb.path)}
            sx={{
              cursor: "pointer",
              "&:hover": {
                color: "primary.main",
              },
            }}
          >
            {crumb.label}
          </Link>
        );
      })}
    </Breadcrumbs>
  );
};

export default DashboardBreadcrumbs;
