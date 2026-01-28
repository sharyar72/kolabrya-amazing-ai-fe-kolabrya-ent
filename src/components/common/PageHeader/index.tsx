import React from 'react';
import { Box, Typography } from '@mui/material';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    rightAction?: React.ReactNode;
    className?: string;
}

const PageHeader: React.FC<PageHeaderProps> = ({
    title,
    subtitle,
    rightAction,
    className = ''
}) => {
    return (
        <Box
            className={className}
            sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 4,
                pb: 2,
                borderBottom: '1px solid #e2e8f0',
                mt: -1 // Slight offset to align well with dashboard layout
            }}
        >
            <Box>
                <Typography sx={{ fontSize: '26px', fontWeight: 700, color: '#111827' }}>
                    {title}
                </Typography>
                {subtitle && (
                    <Typography sx={{ fontSize: '15px', color: '#64748b', mt: 0.5 }}>
                        {subtitle}
                    </Typography>
                )}
            </Box>
            {rightAction && (
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    {rightAction}
                </Box>
            )}
        </Box>
    );
};

export default PageHeader;
