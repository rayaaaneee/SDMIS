import { Card, CardContent, Grid, Typography } from "@mui/material";

export interface StatItem {
  label: string;
  value: number | string;
  color: string;
}

interface DashboardStatsGridProps {
  stats: StatItem[];
}

export function DashboardStatsGrid({ stats }: DashboardStatsGridProps) {
  return (
    <Grid container spacing={3}>
      {stats.map((stat, index) => (
        <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="overline" color="text.secondary">
                {stat.label}
              </Typography>
              <Typography
                variant="h3"
                sx={{ color: stat.color, fontWeight: 700 }}
              >
                {stat.value}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
