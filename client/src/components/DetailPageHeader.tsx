import { type FC, type ReactNode } from "react";
import { Box, Typography, useTheme } from "@mui/material";

interface DetailPageHeaderProps {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  color: string;
  actions?: ReactNode;
}

export const DetailPageHeader: FC<DetailPageHeaderProps> = ({ icon, title, subtitle, color, actions }) => {
  const theme = useTheme();
  
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        flexWrap: "wrap",
      }}
    >
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: 2,
          background: `linear-gradient(135deg, ${color} 0%, ${theme.palette.mode === "dark" ? color : color}dd 100%)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          boxShadow: 3,
        }}
      >
        {icon}
      </Box>
      <Box sx={{ flex: 1 }}>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 700,
            fontSize: { xs: "1.75rem", sm: "2.5rem", md: "3rem" },
            background: `linear-gradient(135deg, ${color} 0%, ${theme.palette.mode === "dark" ? color : color}dd 100%)`,
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="h6" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
      {actions && <Box>{actions}</Box>}
    </Box>
  );
};
