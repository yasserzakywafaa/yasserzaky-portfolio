"use client";

import { Add } from "@mui/icons-material";
import { Box, Button, Typography } from "@mui/material";
import { DataGrid, type GridPaginationModel } from "@mui/x-data-grid";
import { useEffect, useState } from "react";

import { dataGridStyle } from "@/src/lib/application/shared/themes";
import CreateUserDialog from "./CreateUserDialog";
import { getDashboardUsersDataGridConfig } from "./features/dataGridConfig";
import { useDashboardAdminUsersContext } from "./store/Provider";

const DashboardAdminUsers = () => {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const {
    store: {
      state: { isFetching, users, paging },
    },
    manager: { setUp, handleGetUsersByPage },
  } = useDashboardAdminUsersContext();

  const config = getDashboardUsersDataGridConfig(users);

  const handlePaginationModelChange = (model: GridPaginationModel) => {
    void handleGetUsersByPage(model.page + 1, model.pageSize);
  };

  useEffect(() => {
    void setUp();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 1,
        }}
      >
        <Typography variant="h4" component="h1" color="primary">
          Users
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          size="small"
          onClick={() => setIsCreateDialogOpen(true)}
        >
          Create User
        </Button>
      </Box>
      <Typography variant="body1" sx={{ color: "text.secondary", mb: 3 }}>
        {paging.totalCount
          ? `${paging.totalCount} total`
          : "Manage users, roles, and permissions from here."}
      </Typography>

      <CreateUserDialog
        open={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
        onSuccess={() => void handleGetUsersByPage(1, paging.pageSize || 10)}
      />

      <Box sx={{ overflowX: "auto", position: "relative", width: "100%" }}>
        <DataGrid
          showToolbar
          rows={config.rows}
          columns={config.columns}
          paginationMode="server"
          rowCount={paging.totalCount || 0}
          paginationModel={{
            page: (paging.pageNumber || 1) - 1,
            pageSize: paging.pageSize || 10,
          }}
          onPaginationModelChange={handlePaginationModelChange}
          pageSizeOptions={[10, 20, 50, 100]}
          disableRowSelectionOnClick
          loading={isFetching}
          autoHeight
          sx={dataGridStyle()}
        />
      </Box>
    </Box>
  );
};

export default DashboardAdminUsers;
