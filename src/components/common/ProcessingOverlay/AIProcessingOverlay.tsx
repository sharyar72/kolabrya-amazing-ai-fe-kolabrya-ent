import React from 'react';
import { Box, Typography, LinearProgress, CircularProgress } from '@mui/material';
import { LuBrain, LuCircleCheck } from 'react-icons/lu';

interface AIProcessingOverlayProps {
    progress: number;
}

const AIProcessingOverlay: React.FC<AIProcessingOverlayProps> = ({ progress }) => {
    const steps = [
        { label: 'Reading documents', completed: progress >= 25 },
        { label: 'Identifying parties', completed: progress >= 50 },
        { label: 'Extracting allegations', completed: progress >= 75 },
        { label: 'Organizing information', completed: progress >= 100 },
    ];

    return (
        <Box
            sx={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                zIndex: 9999,
            }}
        >
            <Box
                sx={{
                    width: '100%',
                    maxSize: '500px',
                    maxWidth: '500px',
                    backgroundColor: 'white',
                    borderRadius: '24px',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
                    p: 6,
                    textAlign: 'center',
                    border: '1px solid #f1f5f9',
                }}
            >
                {/* AI Icon */}
                <Box
                    sx={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '20px',
                        backgroundColor: '#005BA1',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        margin: '0 auto 32px',
                        color: 'white',
                        boxShadow: '0 8px 16px rgba(0, 91, 161, 0.2)',
                    }}
                >
                    <LuBrain size={48} />
                </Box>

                <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, color: '#1a1a1a' }}>
                    AI is Analyzing Your Documents
                </Typography>
                <Typography variant="body2" sx={{ color: '#64748b', mb: 4 }}>
                    Extracting allegations, parties, dates, and key information...
                </Typography>

                {/* Progress Bar */}
                <Box sx={{ mb: 4 }}>
                    <LinearProgress
                        variant="determinate"
                        value={progress}
                        sx={{
                            height: 8,
                            borderRadius: 4,
                            backgroundColor: '#e2e8f0',
                            '& .MuiLinearProgress-bar': {
                                borderRadius: 4,
                                backgroundColor: '#005BA1',
                            },
                        }}
                    />
                    <Typography variant="caption" sx={{ mt: 1, display: 'block', color: '#94a3b8', fontWeight: 600 }}>
                        {progress}% complete
                    </Typography>
                </Box>

                {/* Checklist */}
                <Box sx={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 2, px: 2 }}>
                    {steps.map((step, index) => (
                        <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            {step.completed ? (
                                <LuCircleCheck className="text-green-500" size={20} />
                            ) : (
                                progress > (index * 25) ? (
                                    <CircularProgress size={20} thickness={5} sx={{ color: '#94a3b8' }} />
                                ) : (
                                    <Box sx={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid #e2e8f0' }} />
                                )
                            )}
                            <Typography
                                variant="body2"
                                sx={{
                                    fontWeight: 500,
                                    color: step.completed ? '#1a1a1a' : '#94a3b8',
                                }}
                            >
                                {step.label}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            </Box>
        </Box>
    );
};

export default AIProcessingOverlay;
