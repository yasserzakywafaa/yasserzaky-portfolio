"use client";

import {
  Box,
  Card,
  CardContent,
  Checkbox,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  type SelectChangeEvent,
  TextField,
  Typography,
} from "@mui/material";
import { CreditCard as CreditCardIcon } from "@mui/icons-material";

import type {
  AuthUser,
  ClientPaymentStatus,
  ClientSubscriptionPlan,
} from "@/src/lib/application/shared/authTypes";

const SUBSCRIPTION_PLANS: ClientSubscriptionPlan[] = [
  "Free",
  "Lite",
  "Basic",
  "Essential",
  "Premium",
];

const formatDate = (value?: string | Date) => {
  if (!value) return "N/A";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "N/A" : date.toLocaleString();
};

interface SubscriptionDetailsCardProps {
  user: AuthUser | null;
  subscriptionType: ClientSubscriptionPlan;
  maxProjectsAllowed: number;
  paymentStatus: ClientPaymentStatus;
  apiAccessAllowed: boolean;
  onSubscriptionTypeChange: (type: ClientSubscriptionPlan) => void;
  onMaxProjectsAllowedChange: (maxProjectsAllowed: number) => void;
  onPaymentStatusChange: (paymentStatus: ClientPaymentStatus) => void;
  onApiAccessAllowedChange: (apiAccessAllowed: boolean) => void;
}

const SubscriptionDetailsCard = ({
  user,
  subscriptionType,
  maxProjectsAllowed,
  paymentStatus,
  apiAccessAllowed,
  onSubscriptionTypeChange,
  onMaxProjectsAllowedChange,
  onPaymentStatusChange,
  onApiAccessAllowedChange,
}: SubscriptionDetailsCardProps) => {
  if (!user?.subscription) return null;

  const subscription = user.subscription;

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
          <CreditCardIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Subscription Details</Typography>
        </Box>

        <Grid container spacing={2}>
          <Grid container size={{ xs: 12 }} sx={{ gap: 2 }}>
            <Grid size={{ xs: 6, sm: 2 }}>
              <Typography variant="body2">Subscription ID:</Typography>
            </Grid>
            <Grid size="auto">
              <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                {subscription.id || "N/A"}
              </Typography>
            </Grid>
          </Grid>

          <Grid container size={{ xs: 12 }} sx={{ gap: 2 }}>
            <Grid size={{ xs: 6, sm: 2 }}>
              <Typography variant="body2">Start Date:</Typography>
            </Grid>
            <Grid size="auto">
              <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                {formatDate(subscription.startDate)}
              </Typography>
            </Grid>
          </Grid>

          <Grid container size={{ xs: 12 }} sx={{ gap: 2 }}>
            <Grid size={{ xs: 6, sm: 2 }}>
              <Typography variant="body2">End Date:</Typography>
            </Grid>
            <Grid size="auto">
              <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                {formatDate(subscription.endDate)}
              </Typography>
            </Grid>
          </Grid>

          <Divider sx={{ my: 2, width: "50%" }} />

          <Grid
            container
            size={{ xs: 12 }}
            sx={{ gap: 2, alignItems: "center" }}
          >
            <Grid size={{ xs: 12, sm: 4 }}>
              <FormControl fullWidth>
                <InputLabel id="subscription-type-label">Type</InputLabel>
                <Select
                  labelId="subscription-type-label"
                  value={subscriptionType}
                  label="Type"
                  onChange={(e: SelectChangeEvent) =>
                    onSubscriptionTypeChange(
                      e.target.value as ClientSubscriptionPlan,
                    )
                  }
                >
                  {SUBSCRIPTION_PLANS.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <Grid
            container
            size={{ xs: 12 }}
            sx={{ gap: 2, alignItems: "center" }}
          >
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                type="number"
                label="Max Projects Allowed"
                value={maxProjectsAllowed}
                onChange={(e) => {
                  const value = parseInt(e.target.value, 10) || 0;
                  onMaxProjectsAllowedChange(Math.max(0, value));
                }}
                slotProps={{ htmlInput: { min: 0 } }}
                fullWidth
              />
            </Grid>
          </Grid>

          <Grid
            container
            size={{ xs: 12 }}
            sx={{ gap: 2, alignItems: "center" }}
          >
            <Grid size={{ xs: 12, sm: 4 }}>
              <FormControl fullWidth>
                <InputLabel id="payment-status-label">
                  Payment Status
                </InputLabel>
                <Select
                  labelId="payment-status-label"
                  value={paymentStatus}
                  label="Payment Status"
                  onChange={(e: SelectChangeEvent) =>
                    onPaymentStatusChange(
                      e.target.value as ClientPaymentStatus,
                    )
                  }
                >
                  <MenuItem value="paid">Paid</MenuItem>
                  <MenuItem value="unpaid">Unpaid</MenuItem>
                  <MenuItem value="no_payment_required">
                    No Payment Required
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <Divider sx={{ my: 2, width: "50%" }} />

          <Grid container size={{ xs: 12 }} sx={{ gap: 2 }}>
            <Grid size={{ xs: 6, sm: 2 }}>
              <Typography variant="body2">Price:</Typography>
            </Grid>
            <Grid size="auto">
              <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                {subscription.price?.unit_amount != null
                  ? `${subscription.price.unit_amount / 100} ${
                      subscription.price.currency || ""
                    }`
                  : "N/A"}
              </Typography>
            </Grid>
          </Grid>

          {subscription.api && (
            <>
              <Grid container size={{ xs: 12 }} sx={{ alignItems: "center" }}>
                <Grid size={{ xs: 6, sm: 2 }}>
                  <Typography variant="body2">API Access:</Typography>
                </Grid>
                <Grid size="auto">
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={apiAccessAllowed}
                        onChange={(e) =>
                          onApiAccessAllowedChange(e.target.checked)
                        }
                      />
                    }
                    label="Allowed"
                  />
                </Grid>
              </Grid>

              {subscription.api.apiKey ? (
                <Grid container size={{ xs: 12 }} sx={{ overflow: "auto" }}>
                  <Grid size={{ xs: 6, sm: 2 }}>
                    <Typography variant="body2">API Key:</Typography>
                  </Grid>
                  <Grid size="auto">
                    <Typography component="code">
                      {subscription.api.apiKey}
                    </Typography>
                  </Grid>
                </Grid>
              ) : null}
            </>
          )}
        </Grid>
      </CardContent>
    </Card>
  );
};

export default SubscriptionDetailsCard;
