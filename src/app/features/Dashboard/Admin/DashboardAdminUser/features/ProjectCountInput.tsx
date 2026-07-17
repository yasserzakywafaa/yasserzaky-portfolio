"use client";

import { Box, Card, CardContent, TextField, Typography } from "@mui/material";
import { Article as ArticleIcon } from "@mui/icons-material";

import type { AuthUser } from "@/src/lib/application/shared/authTypes";

interface ProjectCountInputProps {
  user: AuthUser | null;
  value: number;
  onChange: (projectsCount: number) => void;
}

const ProjectCountInput = ({
  user,
  value,
  onChange,
}: ProjectCountInputProps) => {
  if (!user) return null;

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
          <ArticleIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Project Count</Typography>
        </Box>
        <TextField
          type="number"
          label="Project Count"
          value={value}
          onChange={(e) => {
            const newValue = parseInt(e.target.value, 10) || 0;
            onChange(Math.max(0, newValue));
          }}
          slotProps={{ htmlInput: { min: 0 } }}
          fullWidth
        />
        <Typography variant="body2" sx={{ color: "text.secondary", mt: 1 }}>
          How many projects created in the current subscription period.
        </Typography>
      </CardContent>
    </Card>
  );
};

export default ProjectCountInput;
