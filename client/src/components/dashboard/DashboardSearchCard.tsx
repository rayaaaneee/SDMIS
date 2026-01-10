import {
  Card,
  CardContent,
  Stack,
  Tab,
  Tabs,
  TextField,
  InputAdornment,
  useTheme,
} from "@mui/material";
import { Search as SearchIcon } from "@mui/icons-material";
import type { ReactNode } from "react";

export interface TabItem {
  label: string;
  count?: number;
}

interface DashboardSearchCardProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  tabs?: TabItem[];
  tabValue?: number;
  onTabChange?: (value: number) => void;
  tabColor?: string;
  children?: ReactNode;
}

export function DashboardSearchCard({
  searchQuery,
  onSearchChange,
  searchPlaceholder,
  tabs,
  tabValue = 0,
  onTabChange,
  tabColor,
  children,
}: DashboardSearchCardProps) {
  const theme = useTheme();
  const activeTabColor = tabColor || theme.palette.primary.main;

  return (
    <Card elevation={3}>
      <CardContent>
        <Stack spacing={2}>
          <TextField
            fullWidth
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          {tabs && tabs.length > 0 && onTabChange && (
            <Tabs
              value={tabValue}
              onChange={(_, newValue) => onTabChange(newValue)}
              variant="fullWidth"
              sx={{
                "& .MuiTab-root.Mui-selected": {
                  color: activeTabColor,
                },
                "& .MuiTabs-indicator": {
                  backgroundColor: activeTabColor,
                },
              }}
            >
              {tabs.map((tab, index) => (
                <Tab
                  key={index}
                  label={tab.count !== undefined ? `${tab.label} (${tab.count})` : tab.label}
                />
              ))}
            </Tabs>
          )}
          {children}
        </Stack>
      </CardContent>
    </Card>
  );
}
