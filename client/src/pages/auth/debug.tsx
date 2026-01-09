import { useAuth } from "@/hooks/use-auth";
import keycloak from "@/auth/keycloak";
import {
    Box,
    Button,
    Card,
    CardContent,
    Container,
    Typography,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableRow,
    Chip,
    Alert,
    AlertTitle,
    Paper,
} from "@mui/material";
import {
    Refresh as RefreshIcon,
    CheckCircle as CheckIcon,
    Cancel as CancelIcon,
    HourglassEmpty as LoadingIcon,
    Person as PersonIcon,
    VpnKey as KeyIcon,
    Code as CodeIcon,
    Lightbulb as LightbulbIcon,
    ContentCopy as CopyIcon,
} from "@mui/icons-material";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { materialLight } from 'react-syntax-highlighter/dist/esm/styles/prism';

import { useState } from "react";

    type StatusChipProps = { status: boolean };

    const StatusChip = ({ status }: StatusChipProps) => (
        <Chip
            icon={status ? <CheckIcon /> : <CancelIcon />}
            label={status ? "Yes" : "No"}
            color={status ? "success" : "error"}
            size="small"
        />
    );


/**
 * Debug page to troubleshoot user data and authentication issues
 */
const AuthDebug = () => {
    const { user, isAuthenticated, isLoading } = useAuth();
    const [copied, setCopied] = useState(false);

    const refreshData = () => {
        window.location.reload();
    };

        const handleCopyToken = () => {
        if (keycloak.token) {
            navigator.clipboard.writeText(keycloak.token);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const renderColoredToken = (token: string) => {
        const parts = token.split('.');
        if (parts.length !== 3) return token;

        const colors = ['#d32f2f', '#1976d2', '#388e3c']; // red, blue, green
        
        return (
            <>
                {parts.map((part, index) => (
                    <span key={index}>
                        <span style={{ color: colors[index], fontWeight: 500 }}>{part}</span>
                        {index < parts.length - 1 && <span style={{ color: '#666' }}>.</span>}
                    </span>
                ))}
            </>
        );
    };

    return (
        <Box
            sx={{
                minHeight: "100vh",
                bgcolor: "background.default",
                py: 4,
            }}
        >
            <Container maxWidth="lg">
                <Stack spacing={4}>
                    {/* Header */}
                    <Box sx={{ textAlign: "center" }}>
                        <Typography
                            variant="h3"
                            component="h1"
                            gutterBottom
                            sx={{
                                fontWeight: 700,
                                background: (theme) =>
                                    `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                                backgroundClip: "text",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                            }}
                        >
                            Authentication Debugging
                        </Typography>
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                            Diagnose authentication and user data issues
                        </Typography>
                        <Button
                            variant="contained"
                            startIcon={<RefreshIcon />}
                            onClick={refreshData}
                            sx={{ mt: 2 }}
                        >
                            Refresh Page
                        </Button>
                    </Box>

                    {/* Auth Context Status */}
                    <Card elevation={3}>
                        <CardContent>
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                                <PersonIcon color="primary" />
                                <Typography variant="h5" fontWeight={600}>
                                    Authentication Context Status
                                </Typography>
                            </Stack>
                            <TableContainer>
                                <Table>
                                    <TableBody>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 600 }}>Loading</TableCell>
                                            <TableCell>
                                                <Chip
                                                    icon={isLoading ? <LoadingIcon /> : <CheckIcon />}
                                                    label={isLoading ? "In Progress" : "Completed"}
                                                    color={isLoading ? "warning" : "success"}
                                                    size="small"
                                                />
                                            </TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 600 }}>Authenticated</TableCell>
                                            <TableCell>
                                                <StatusChip status={isAuthenticated} />
                                            </TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 600 }}>User Object</TableCell>
                                            <TableCell>
                                                <StatusChip status={!!user} />
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </CardContent>
                    </Card>

                    {/* User Data from Context */}
                    <Card elevation={3}>
                        <CardContent>
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                                <PersonIcon color="primary" />
                                <Typography variant="h5" fontWeight={600}>
                                    User Data (useAuth)
                                </Typography>
                            </Stack>
                            {user ? (
                                <TableContainer>
                                    <Table>
                                        <TableBody>
                                            <TableRow>
                                                <TableCell sx={{ fontWeight: 600 }}>Username</TableCell>
                                                <TableCell sx={{ color: user.username ? "text.primary" : "error.main" }}>
                                                    {user.username || "❌ Not defined"}
                                                </TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                                                <TableCell sx={{ color: user.email ? "text.primary" : "error.main" }}>
                                                    {user.email || "❌ Not defined"}
                                                </TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell sx={{ fontWeight: 600 }}>Full Name</TableCell>
                                                <TableCell sx={{ color: user.name ? "text.primary" : "error.main" }}>
                                                    {user.name || "❌ Not defined"}
                                                </TableCell>
                                            </TableRow>
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            ) : (
                                <Alert severity="error">User object is null or undefined</Alert>
                            )}
                        </CardContent>
                    </Card>

                    {/* Keycloak Instance */}
                    <Card elevation={3}>
                        <CardContent>
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                                <KeyIcon color="primary" />
                                <Typography variant="h5" fontWeight={600}>
                                    Keycloak Instance
                                </Typography>
                            </Stack>
                            <TableContainer>
                                <Table>
                                    <TableBody>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 600 }}>Keycloak Authenticated</TableCell>
                                            <TableCell>
                                                <StatusChip status={!!keycloak.authenticated} />
                                            </TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 600 }}>Token Exists</TableCell>
                                            <TableCell>
                                                <StatusChip status={!!keycloak.token} />
                                            </TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 600 }}>Parsed Token Exists</TableCell>
                                            <TableCell>
                                                <StatusChip status={!!keycloak.tokenParsed} />
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </CardContent>
                    </Card>

                    {/* JWT Token Display */}
                    <Card elevation={3}>
                        <CardContent>
                            <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <KeyIcon color="primary" />
                                    <Typography variant="h5" fontWeight={600}>
                                        JWT Token
                                    </Typography>
                                </Stack>
                                <Button
                                    variant="outlined"
                                    size="small"
                                    startIcon={<CopyIcon />}
                                    onClick={handleCopyToken}
                                    disabled={!keycloak.token}
                                    color={copied ? "success" : "primary"}
                                >
                                    {copied ? "Copied!" : "Copy"}
                                </Button>
                            </Stack>
                            {keycloak.token ? (
                                <Paper
                                    sx={{
                                        p: 2,
                                        bgcolor: 'grey.50',
                                        border: 1,
                                        borderColor: 'grey.300',
                                        borderRadius: 2,
                                        fontFamily: 'monospace',
                                        fontSize: '0.875rem',
                                        wordBreak: 'break-all',
                                        lineHeight: 1.6,
                                    }}
                                >
                                    <Typography component="div" sx={{ fontFamily: 'inherit', fontSize: 'inherit' }}>
                                        {renderColoredToken(keycloak.token)}
                                    </Typography>
                                </Paper>
                            ) : (
                                <Alert severity="error">
                                    JWT token is not available
                                </Alert>
                            )}
                        </CardContent>
                    </Card>

                    {/* Token Parsed Data */}
                    <Card elevation={3}>
                        <CardContent>
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                                <CodeIcon color="primary" />
                                <Typography variant="h5" fontWeight={600}>
                                    Token Data (Keycloak)
                                </Typography>
                            </Stack>
                            {keycloak.tokenParsed ? (
                                <TableContainer>
                                    <Table>
                                        <TableBody>
                                            <TableRow>
                                                <TableCell sx={{ fontWeight: 600 }}>preferred_username</TableCell>
                                                <TableCell
                                                    sx={{
                                                        color: keycloak.tokenParsed.preferred_username
                                                            ? "text.primary"
                                                            : "error.main",
                                                    }}
                                                >
                                                    {keycloak.tokenParsed.preferred_username || "❌ Not defined"}
                                                </TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell sx={{ fontWeight: 600 }}>email</TableCell>
                                                <TableCell
                                                    sx={{
                                                        color: keycloak.tokenParsed.email ? "text.primary" : "error.main",
                                                    }}
                                                >
                                                    {keycloak.tokenParsed.email || "❌ Not defined"}
                                                </TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell sx={{ fontWeight: 600 }}>name</TableCell>
                                                <TableCell
                                                    sx={{
                                                        color: keycloak.tokenParsed.name ? "text.primary" : "error.main",
                                                    }}
                                                >
                                                    {keycloak.tokenParsed.name || "❌ Not defined"}
                                                </TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell sx={{ fontWeight: 600 }}>given_name</TableCell>
                                                <TableCell>{keycloak.tokenParsed.given_name || "N/A"}</TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell sx={{ fontWeight: 600 }}>family_name</TableCell>
                                                <TableCell>{keycloak.tokenParsed.family_name || "N/A"}</TableCell>
                                            </TableRow>
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            ) : (
                                <Alert severity="error">Parsed token is null or undefined</Alert>
                            )}
                        </CardContent>
                    </Card>

                    {/* Raw Token Parsed JSON */}
                    <Card elevation={3}>
                        <CardContent>
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                                <CodeIcon color="primary" />
                                <Typography variant="h5" fontWeight={600}>
                                    Raw Token (JSON)
                                </Typography>
                            </Stack>
                            <Box
                                sx={{
                                    borderRadius: 2,
                                    overflow: "hidden",
                                    border: 1,
                                    borderColor: "grey.300",
                                    "& pre": {
                                        margin: "0 !important",
                                        borderRadius: "8px !important",
                                    },
                                }}
                            >
                                <SyntaxHighlighter
                                    language="json"
                                    style={materialLight}
                                    customStyle={{
                                        fontSize: "0.875rem",
                                        maxHeight: "400px",
                                        margin: 0,
                                    }}
                                >
                                    {JSON.stringify(keycloak.tokenParsed, null, 2)}
                                </SyntaxHighlighter>
                            </Box>
                        </CardContent>
                    </Card>

                    {/* Recommendations */}
                    <Card elevation={3} sx={{ borderLeft: 4, borderColor: "warning.main" }}>
                        <CardContent>
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                                <LightbulbIcon color="warning" />
                                <Typography variant="h5" fontWeight={600}>
                                    Troubleshooting Recommendations
                                </Typography>
                            </Stack>
                            <Stack spacing={1.5}>
                                {!isAuthenticated && (
                                    <Alert severity="error">
                                        <strong>Not authenticated</strong> - Please sign in first
                                    </Alert>
                                )}
                                {isAuthenticated && !keycloak.tokenParsed && (
                                    <Alert severity="warning">
                                        <strong>Token not parsed</strong> - Check Keycloak initialization
                                    </Alert>
                                )}
                                {isAuthenticated &&
                                    keycloak.tokenParsed &&
                                    !keycloak.tokenParsed.preferred_username && (
                                        <Alert severity="warning">
                                            <strong>Username missing</strong> - Check Keycloak user mappers
                                        </Alert>
                                    )}
                                {isAuthenticated && keycloak.tokenParsed && !keycloak.tokenParsed.email && (
                                    <Alert severity="warning">
                                        <strong>Email missing</strong> - Check user profile and Keycloak mappers
                                    </Alert>
                                )}
                                {isAuthenticated && user && !user.username && !user.email && !user.name && (
                                    <Alert severity="error">
                                        <strong>All user fields are null</strong> - Token claims are missing, check Keycloak client mappers
                                    </Alert>
                                )}
                                {isAuthenticated && !user && (
                                    <Alert severity="error">
                                        <strong>User context is null</strong> - AuthProvider may not be setting user state correctly
                                    </Alert>
                                )}
                                {!isLoading && isAuthenticated && user && user.username && (
                                    <Alert severity="success" icon={<CheckIcon />}>
                                        <AlertTitle>Everything works perfectly!</AlertTitle>
                                        User data is loaded correctly
                                    </Alert>
                                )}
                            </Stack>
                        </CardContent>
                    </Card>
                </Stack>
            </Container>
        </Box>
    );
};

export default AuthDebug;
