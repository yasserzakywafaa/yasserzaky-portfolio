"use client";

import { Block, Delete, Edit, LockOpen, MoreVert } from "@mui/icons-material";
import {
  Box,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import type { GridRenderCellParams } from "@mui/x-data-grid";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { routes } from "@/src/lib/application/routes";
import type { DashboardUsersGridFields } from "./dataGridConfig";
import DeleteUserDialog from "./deleteUserDialog";
import { useDashboardAdminUsersContext } from "../store/Provider";

const DataGridRowActionsMenu = (
  params: GridRenderCellParams<DashboardUsersGridFields>,
) => {
  const router = useRouter();
  const {
    manager: { handleBlockUser, handleUnblockUser, handleDeleteUser },
  } = useDashboardAdminUsersContext();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const handleMenuClose = () => setAnchorEl(null);

  const handleToggleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(anchorEl ? null : event.currentTarget);
  };

  const isUserBlocked = (status: string) =>
    status === "suspended" || status === "banned";

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: 1,
      }}
    >
      <IconButton
        size="small"
        color="primary"
        sx={(theme) => ({
          borderRadius: "0px",
          border: `1px solid ${theme.palette.primary.main}`,
        })}
        aria-haspopup="true"
        onClick={handleToggleMenu}
      >
        <MoreVert />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem
          onClick={() => {
            router.push(routes.dashboard.admin.users.userById(params.row.id));
            handleMenuClose();
          }}
        >
          <Edit fontSize="small" sx={{ mr: 1 }} />
          <Typography variant="body2">View/Edit</Typography>
        </MenuItem>

        <Divider sx={{ my: 1 }} />

        {isUserBlocked(params.row.status) ? (
          <MenuItem
            onClick={() => {
              void handleUnblockUser(params.row.id);
              handleMenuClose();
            }}
          >
            <LockOpen fontSize="small" sx={{ mr: 1 }} />
            <Typography variant="body2">Unblock</Typography>
          </MenuItem>
        ) : (
          <MenuItem
            onClick={() => {
              void handleBlockUser(params.row.id);
              handleMenuClose();
            }}
          >
            <Block fontSize="small" sx={{ mr: 1 }} />
            <Typography variant="body2">Block</Typography>
          </MenuItem>
        )}

        <MenuItem
          onClick={() => {
            const user = params.row.user;
            setUserToDelete({
              id: params.row.id,
              name: `${user.name.givenName} ${user.name.familyName}`,
            });
            setIsDeleteDialogOpen(true);
            handleMenuClose();
          }}
          sx={{ color: "error.main" }}
        >
          <Delete fontSize="small" sx={{ mr: 1 }} />
          <Typography variant="body2">Delete</Typography>
        </MenuItem>
      </Menu>

      {userToDelete && (
        <DeleteUserDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => {
            setIsDeleteDialogOpen(false);
            setUserToDelete(null);
          }}
          onConfirm={() => {
            void handleDeleteUser(userToDelete.id);
            setIsDeleteDialogOpen(false);
            setUserToDelete(null);
          }}
          userName={userToDelete.name}
        />
      )}
    </Box>
  );
};

export default DataGridRowActionsMenu;
