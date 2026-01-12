import {
  Card,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";
import type { ReactNode } from "react";
import type { SvgIconComponent } from "@mui/icons-material";

export interface TableColumn {
  label: string;
  key: string;
}

interface DashboardTableProps {
  columns: TableColumn[];
  headerColor: string;
  loading?: boolean;
  loadingMessage?: string;
  isEmpty: boolean;
  emptyIcon: SvgIconComponent;
  emptyTitle: string;
  emptyMessage: string;
  children: ReactNode;
  // Pagination props
  totalCount: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (event: unknown, newPage: number) => void;
  onRowsPerPageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  rowsPerPageOptions?: number[];
}

export function DashboardTable({
  columns,
  headerColor,
  loading = false,
  loadingMessage = "Chargement...",
  isEmpty,
  emptyIcon: EmptyIcon,
  emptyTitle,
  emptyMessage,
  children,
  totalCount,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  rowsPerPageOptions = [5, 10, 25, 50],
}: DashboardTableProps) {
  return (
    <Card elevation={3}>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow
              sx={{
                backgroundColor: headerColor,
                "& th": { color: "white", fontWeight: 600 },
              }}
            >
              {columns.map((column) => (
                <TableCell key={column.key}>{column.label}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={columns.length} align="center" sx={{ py: 4 }}>
                  <Typography>{loadingMessage}</Typography>
                </TableCell>
              </TableRow>
            ) : isEmpty ? (
              <TableRow>
                <TableCell colSpan={columns.length} align="center" sx={{ py: 4 }}>
                  <Stack spacing={2} alignItems="center">
                    <EmptyIcon sx={{ fontSize: 60, color: "text.secondary" }} />
                    <Typography variant="h6" color="text.secondary">
                      {emptyTitle}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {emptyMessage}
                    </Typography>
                  </Stack>
                </TableCell>
              </TableRow>
            ) : (
              children
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={totalCount}
        page={page}
        onPageChange={onPageChange}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={onRowsPerPageChange}
        rowsPerPageOptions={rowsPerPageOptions}
        labelRowsPerPage="Éléments par page :"
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
      />
    </Card>
  );
}
