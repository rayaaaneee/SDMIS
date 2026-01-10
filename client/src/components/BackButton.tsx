import { type FC } from "react";
import { useNavigate } from "react-router-dom";
import { IconButton, Tooltip } from "@mui/material";
import { ArrowBack as ArrowBackIcon } from "@mui/icons-material";

interface BackButtonProps {
    to: string;
    tooltip?: string;
    color?: string;
}

export const BackButton: FC<BackButtonProps> = ({ to, tooltip = "Retour", color = "primary.main" }) => {
    const navigate = useNavigate();

    return (
        <Tooltip title={tooltip} arrow placement="right">
            <IconButton
                onClick={() => navigate(to)}
                sx={{
                    bgcolor: color,
                    color: "white",
                    boxShadow: 2,
                    "&:hover": {
                        bgcolor: color,
                        filter: "brightness(0.9)",
                        boxShadow: 4,
                        transform: "translateX(-2px)",
                    },
                    transition: "all 0.2s",
                }}
            >
                <ArrowBackIcon />
            </IconButton>
        </Tooltip>
    );
};
