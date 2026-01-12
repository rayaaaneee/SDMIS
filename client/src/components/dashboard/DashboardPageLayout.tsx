import { Container, Stack } from "@mui/material";
import type { ReactNode } from "react";

interface DashboardPageLayoutProps {
  children: ReactNode;
}

export function DashboardPageLayout({ children }: DashboardPageLayoutProps) {
  return (
    <Container maxWidth="xl" sx={{ py: { xs: 2, sm: 3, md: 4 }, px: { xs: 1, sm: 2, md: 3 } }}>
      <Stack spacing={{ xs: 2, sm: 3 }}>
        {children}
      </Stack>
    </Container>
  );
}
