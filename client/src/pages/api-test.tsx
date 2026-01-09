import { useState, useEffect } from "react";
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    Alert,
    CircularProgress,
    Chip,
} from "@mui/material";
import { Refresh as RefreshIcon, CheckCircle as CheckCircleIcon } from "@mui/icons-material";
import { getApiUrl } from "@/lib/apiConfig";
import { fetchWithAuth } from "@/lib/fetchWithAuth";

const ApiTest = () => {
    const [loading, setLoading] = useState(false);
    const [response, setResponse] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [lastFetch, setLastFetch] = useState<Date | null>(null);

    const endpoint = "/api";

    const fetchApiRoot = async () => {
        setLoading(true);
        setError(null);
        setResponse(null);

        try {
            const url = getApiUrl(endpoint);
            const res = await fetchWithAuth(url);

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}: ${res.statusText}`);
            }

            const text = await res.text();
            setResponse(text);
            setLastFetch(new Date());
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error occurred");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Auto-fetch on component mount
        fetchApiRoot();
    }, []);

    const isSuccess = response === "Hello World!";

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" fontWeight={700} gutterBottom>
                API Test
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
                Test API connectivity by fetching the root endpoint
            </Typography>

            <Card sx={{ mt: 3, maxWidth: 800 }}>
                <CardContent>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                        <Typography variant="h6" fontWeight={600}>
                            GET /
                        </Typography>
                        <Button
                            variant="outlined"
                            startIcon={loading ? <CircularProgress size={16} /> : <RefreshIcon />}
                            onClick={fetchApiRoot}
                            disabled={loading}
                        >
                            Test API
                        </Button>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                        <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                            Endpoint:
                        </Typography>
                        <Typography variant="body2" fontFamily="monospace" sx={{ bgcolor: "grey.100", p: 1, borderRadius: 1 }}>
                            {getApiUrl(endpoint)}
                        </Typography>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                        <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                            Expected Response:
                        </Typography>
                        <Typography variant="body2" fontFamily="monospace" sx={{ bgcolor: "grey.100", p: 1, borderRadius: 1 }}>
                            Hello world!
                        </Typography>
                    </Box>

                    {loading && (
                        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                            <CircularProgress />
                        </Box>
                    )}

                    {error && !loading && (
                        <Alert severity="error" sx={{ mt: 2 }}>
                            <Typography variant="body2" fontWeight={600} gutterBottom>
                                Error:
                            </Typography>
                            <Typography variant="body2" fontFamily="monospace">
                                {error}
                            </Typography>
                        </Alert>
                    )}

                    {response && !loading && (
                        <Box sx={{ mt: 2 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <Typography variant="caption" color="text.secondary">
                                    Actual Response:
                                </Typography>
                                {isSuccess ? (
                                    <Chip
                                        icon={<CheckCircleIcon />}
                                        label="Success"
                                        color="success"
                                        size="small"
                                    />
                                ) : (
                                    <Chip
                                        label="Unexpected"
                                        color="warning"
                                        size="small"
                                    />
                                )}
                            </Box>
                            <Alert severity={isSuccess ? "success" : "warning"}>
                                <Typography variant="body2" fontFamily="monospace">
                                    {response}
                                </Typography>
                            </Alert>
                        </Box>
                    )}

                    {lastFetch && !loading && (
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: "block" }}>
                            Last tested: {lastFetch.toLocaleTimeString()}
                        </Typography>
                    )}
                </CardContent>
            </Card>
        </Box>
    );
};

export default ApiTest;
