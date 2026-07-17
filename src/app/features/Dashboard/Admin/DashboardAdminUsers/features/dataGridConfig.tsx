"use client";

import { Box, Chip, Typography } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";

import ProfileAvatar from "@/src/components/shared/ProfileAvatar";
import type {
  AuthUser,
  ClientUserRole,
} from "@/src/lib/application/shared/authTypes";
import DataGridRowActionsMenu from "./dataGridRowActionsMenu";

export interface DashboardUsersGridFields {
  id: string;
  user: AuthUser;
  contact: string;
  type: ClientUserRole;
  source?: AuthUser["provider"];
  joinDate: string;
  status: string;
}

export interface DashboardUsersGridResult {
  rows: DashboardUsersGridFields[];
  columns: GridColDef<DashboardUsersGridFields>[];
}

export const getUserTypeColor = (role: ClientUserRole) => {
  switch (role) {
    case "super_admin":
    case "admin":
      return "warning";
    case "user":
      return "info";
    default:
      return "default";
  }
};

export const getUserTypeLabel = (role: ClientUserRole) => {
  switch (role) {
    case "super_admin":
      return "Super Admin";
    case "admin":
      return "Admin";
    case "user":
      return "Regular";
    default:
      return role;
  }
};

export const getUserStatusColor = (status: string) => {
  switch (status) {
    case "active":
      return "success";
    case "inactive":
      return "default";
    case "suspended":
    case "banned":
      return "error";
    default:
      return "default";
  }
};

export const getAuthSourceLabel = (provider?: AuthUser["provider"]): string => {
  switch (provider) {
    case "google":
      return "Google";
    case "phone":
      return "Phone";
    default:
      return "—";
  }
};

export const getDashboardUsersDataGridConfig = (
  users: AuthUser[],
): DashboardUsersGridResult => {
  if (!users || users.length === 0) return { rows: [], columns: [] };

  const rows: DashboardUsersGridFields[] = users.map((user) => ({
    id: user._id || "",
    user,
    contact: user.email?.trim() || user.phoneNumber?.trim() || "",
    type: user.role || "user",
    source: user.provider,
    joinDate: new Date(user.createdAt || new Date()).toLocaleDateString(
      "en-GB",
      {
        year: "numeric",
        month: "short",
        day: "numeric",
      },
    ),
    status: user.status || "inactive",
  }));

  const columns: GridColDef<(typeof rows)[number]>[] = [
    {
      field: "user",
      headerName: "USER",
      editable: false,
      sortable: true,
      minWidth: 200,
      flex: 1,
      valueGetter: (_value, row) => {
        const { givenName = "", familyName = "" } = row.user.name;
        return `${givenName} ${familyName}`.trim();
      },
      renderCell: (params) => {
        const user = params.row.user;
        const userId = user.userId || user._id || "";
        const displayId =
          userId.length > 8
            ? `#${userId.slice(-6).toUpperCase()}`
            : `#${userId.toUpperCase()}`;

        return (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              height: "100%",
            }}
          >
            <ProfileAvatar user={user} avatarSize={{ width: 32, height: 32 }} />
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: "medium" }}>
                {user.name.givenName} {user.name.familyName}
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                ID {displayId}
              </Typography>
            </Box>
          </Box>
        );
      },
    },
    {
      field: "contact",
      headerName: "CONTACT",
      editable: false,
      sortable: true,
      minWidth: 200,
      flex: 1,
      renderCell: (params) => (
        <Typography variant="body2">{params.row.contact || "—"}</Typography>
      ),
    },
    {
      field: "type",
      headerName: "TYPE",
      editable: false,
      sortable: true,
      minWidth: 120,
      flex: 1,
      renderCell: (params) => (
        <Chip
          label={getUserTypeLabel(params.row.type)}
          color={getUserTypeColor(params.row.type)}
          size="small"
        />
      ),
    },
    {
      field: "source",
      headerName: "SOURCE",
      editable: false,
      sortable: true,
      minWidth: 110,
      flex: 1,
      renderCell: (params) => (
        <Chip
          label={getAuthSourceLabel(params.row.source)}
          color={params.row.source ? "primary" : "default"}
          size="small"
          variant={params.row.source ? "filled" : "outlined"}
        />
      ),
    },
    {
      field: "joinDate",
      headerName: "JOIN DATE",
      editable: false,
      sortable: true,
      minWidth: 120,
      flex: 1,
    },
    {
      field: "status",
      headerName: "STATUS",
      editable: false,
      sortable: true,
      minWidth: 120,
      flex: 1,
      renderCell: (params) => (
        <Chip
          label={
            params.row.status.charAt(0).toUpperCase() +
            params.row.status.slice(1)
          }
          color={getUserStatusColor(params.row.status)}
          size="small"
        />
      ),
    },
    {
      field: "action",
      align: "right",
      type: "actions",
      headerName: "ACTIONS",
      headerAlign: "right",
      flex: 1,
      minWidth: 100,
      editable: false,
      sortable: false,
      resizable: false,
      renderCell: (params) => <DataGridRowActionsMenu {...params} />,
    },
  ];

  return { rows, columns };
};
