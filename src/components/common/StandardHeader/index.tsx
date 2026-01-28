import React from 'react';
import { Box, Typography } from '@mui/material';
import colors from 'styles/color';

interface StandardHeaderProps {
    title: string;
    rightContent?: React.ReactNode;
    className?: string;
}

const StandardHeader: React.FC<StandardHeaderProps> = ({ title, rightContent, className = '' }) => {
    return (
        <Box
            className={className}
            sx={{
                background: colors?.secondary,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: "center",
                padding: "15px 20px",
                color: "white",
                borderRadius: "8px",
                textAlign: "center"
            }}
        >
            <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontSize: "20px", fontWeight: 600, display: 'inline-block' }}>
                    {title}
                </Typography>
            </Box>
            {rightContent && (
                <Box sx={{ ml: 2, display: 'flex', alignItems: 'center' }}>
                    {rightContent}
                </Box>
            )}
        </Box>
    );
};

export default StandardHeader;
