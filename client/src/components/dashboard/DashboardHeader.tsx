import { Box, Typography, useTheme } from "@mui/material";
import { BackButton } from "@/components/BackButton";
import type { SvgIconComponent } from "@mui/icons-material";

interface DashboardHeaderProps {
  title: string;
  subtitle: string;
  icon: SvgIconComponent;
  color: string;
  backTo?: string;
  backTooltip?: string;
}

export function DashboardHeader({
  title,
  subtitle,
  icon: Icon,
  color,
  backTo = "/dashboard",
  backTooltip = "Retour au Tableau de Bord",
}: DashboardHeaderProps) {
  const theme = useTheme();

  // Get the dark variant of the color
  const getDarkColor = (mainColor: string) => {
    if (mainColor === theme.palette.primary.main) return theme.palette.primary.dark;
    if (mainColor === theme.palette.secondary.main) return theme.palette.secondary.dark;
    if (mainColor === theme.palette.error.main) return theme.palette.error.dark;
    if (mainColor === theme.palette.warning.main) return theme.palette.warning.dark;
    if (mainColor === theme.palette.info.main) return theme.palette.info.dark;
    if (mainColor === theme.palette.success.main) return theme.palette.success.dark;
    return mainColor;
  };

  const darkColor = getDarkColor(color);

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: { xs: 1.5, sm: 2 },
          mb: { xs: 1.5, sm: 2 },
          flexWrap: "wrap",
        }}
      >
        <BackButton to={backTo} tooltip={backTooltip} color={color} />
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 56,
            height: 56,
            borderRadius: 2,
            background: `linear-gradient(135deg, ${color} 0%, ${darkColor} 100%)`,
          }}
        >
          <Icon sx={{ fontSize: 32, color: "white" }} />
        </Box>
      </Box>
      <Typography
        variant="h3"
        gutterBottom
        sx={{
          background: `linear-gradient(135deg, ${color} 0%, ${darkColor} 100%)`,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          fontWeight: 700,
        }}
      >
        {title}
      </Typography>
      <Typography variant="h6" color="text.secondary">
        {subtitle}
      </Typography>
    </Box>
  );
}
