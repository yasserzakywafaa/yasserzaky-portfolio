"use client";

import {
  Box,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  type SelectChangeEvent,
  Typography,
} from "@mui/material";
import { AdminPanelSettings as AdminPanelSettingsIcon } from "@mui/icons-material";

import type {
  AuthUser,
  ClientUserRole,
} from "@/src/lib/application/shared/authTypes";

const ROLE_OPTIONS: ClientUserRole[] = ["user", "admin", "super_admin"];

const getRoleLabel = (role: ClientUserRole) => {
  switch (role) {
    case "super_admin":
      return "Super Admin";
    case "admin":
      return "Admin";
    case "user":
      return "User";
    default:
      return role;
  }
};

interface RoleSelectorProps {
  user: AuthUser | null;
  value: ClientUserRole;
  onChange: (role: ClientUserRole) => void;
}

const RoleSelector = ({ user, value, onChange }: RoleSelectorProps) => {
  if (!user) return null;

  const handleRoleChange = (event: SelectChangeEvent) => {
    onChange(event.target.value as ClientUserRole);
  };

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
          <AdminPanelSettingsIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">User Role</Typography>
        </Box>
        <FormControl fullWidth>
          <InputLabel id="role-select-label">Role</InputLabel>
          <Select
            labelId="role-select-label"
            value={value}
            label="Role"
            onChange={handleRoleChange}
          >
            {ROLE_OPTIONS.map((role) => (
              <MenuItem key={role} value={role}>
                {getRoleLabel(role)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Typography variant="body2" sx={{ color: "text.secondary", mt: 1 }}>
          User&apos;s role to control their permissions and access level.
        </Typography>
      </CardContent>
    </Card>
  );
};

export default RoleSelector;
