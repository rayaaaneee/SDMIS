import { type FC, type ReactNode } from "react";
import { Box, CircularProgress, Container, Stack, Typography } from "@mui/material";
import { BackButton } from "./BackButton";

interface DetailPageLayoutProps {
  backTo: string;
  backTooltip: string;
  backButtonColor: string;
  isLoading?: boolean;
  error?: string | null;
  notFoundMessage?: string;
  notFoundIcon?: ReactNode;
  children: ReactNode;
}

export const DetailPageLayout: FC<DetailPageLayoutProps> = ({
  backTo,
  backTooltip,
  backButtonColor,
  isLoading = false,
  error = null,
  notFoundMessage = "Élément non trouvé",
  notFoundIcon,
  children,
}) => {
  const backButton = (
    <Box sx={{ position: "fixed", top: 16, left: { xs: 16, sm: 80, md: 280 }, zIndex: 1200 }}>
      <BackButton to={backTo} tooltip={backTooltip} color={backButtonColor} />
    </Box>
  );

  if (isLoading) {
    return (
      <>
        {backButton}
        <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 3, md: 4 } }}>
          <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 400 }}>
            <CircularProgress size={60} />
          </Box>
        </Container>
      </>
    );
  }

  if (error) {
    return (
      <>
        {backButton}
        <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 3, md: 4 } }}>
          <Box sx={{ textAlign: "center", mt: 4 }}>
            {notFoundIcon}
            <Typography variant="h5" color="text.secondary">
              {error}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {notFoundMessage}
            </Typography>
          </Box>
        </Container>
      </>
    );
  }

  return (
    <>
      {backButton}
      <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 3, md: 4 }, position: "relative" }}>
        <Stack spacing={3}>{children}</Stack>
      </Container>
    </>
  );
};
