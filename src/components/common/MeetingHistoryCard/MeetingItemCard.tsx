import React from 'react';
import { Box, Typography, Button, Chip, Tooltip } from '@mui/material';
import { VideocamOutlined, PeopleOutlined, PlayArrowOutlined, DescriptionOutlined, DeleteOutline, EditOutlined } from '@mui/icons-material';
import colors from "styles/color";

interface MeetingItemCardProps {
    title: string;
    date: string;
    duration?: string;
    participants?: string[];
    caseName?: string;
    status: 'completed' | 'processing';
    onPlay: () => void;
    onTranscript: () => void;
    onEdit: () => void;
    onDelete: () => void;
    onClickTitle: () => void;
}

const MeetingItemCard: React.FC<MeetingItemCardProps> = ({
    title,
    date,
    duration = "45:32",
    participants = ["John Doe", "Jane Smith"],
    caseName = "General Case",
    status,
    onPlay,
    onTranscript,
    onEdit,
    onDelete,
    onClickTitle,
}) => {
    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                padding: '16px 24px',
                backgroundColor: '#fff',
                borderRadius: '12px',
                border: '1px solid #E5E7EB',
                mb: '16px',
                transition: 'all 0.2s ease',
                '&:hover': {
                    borderColor: colors.button,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                },
            }}
        >
            {/* Icon Section */}
            <Box
                sx={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '10px',
                    backgroundColor: '#F9FAFB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mr: '20px',
                    color: '#6B7280',
                    flexShrink: 0,
                }}
            >
                {participants.length > 2 ? (
                    <PeopleOutlined sx={{ fontSize: 24 }} />
                ) : (
                    <VideocamOutlined sx={{ fontSize: 24 }} />
                )}
            </Box>

            {/* Content Section */}
            <Box sx={{ flex: 1, minWidth: 0, mr: 2 }}>
                <Typography
                    onClick={onClickTitle}
                    sx={{
                        fontSize: '17px',
                        fontWeight: 700,
                        color: '#111827',
                        mb: '4px',
                        cursor: 'pointer',
                        '&:hover': {
                            color: colors.button,
                        },
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                    }}
                >
                    {title}
                </Typography>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        color: '#6B7280',
                        fontSize: '14px',
                        flexWrap: 'nowrap',
                        overflow: 'hidden',
                    }}
                >
                    <Typography variant="body2" sx={{ color: '#6B7280', fontSize: '14px' }}>{date}</Typography>
                    <Box component="span" sx={{ color: '#D1D5DB' }}>•</Box>
                    <Typography variant="body2" sx={{ color: '#6B7280', fontSize: '14px' }}>{duration}</Typography>
                    <Box component="span" sx={{ color: '#D1D5DB' }}>•</Box>
                    <Typography
                        variant="body2"
                        sx={{
                            color: '#6B7280',
                            fontSize: '14px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        {participants.join(', ')}
                    </Typography>
                    <Box component="span" sx={{ color: '#D1D5DB' }}>•</Box>
                    <Typography
                        variant="body2"
                        sx={{
                            color: colors.button,
                            fontWeight: 600,
                            fontSize: '14px',
                            cursor: 'pointer',
                            '&:hover': { textDecoration: 'underline' }
                        }}
                    >
                        {caseName}
                    </Typography>
                </Box>
            </Box>

            {/* Action Section */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                <Chip
                    label={status}
                    variant="outlined"
                    size="small"
                    sx={{
                        backgroundColor: status === 'completed' ? '#f0f9ff' : '#f9fafb',
                        color: status === 'completed' ? '#0284c7' : '#4b5563',
                        borderColor: status === 'completed' ? '#bae6fd' : '#e5e7eb',
                        fontSize: '12px',
                        fontWeight: 600,
                        textTransform: 'capitalize',
                        height: '28px',
                        px: '4px',
                    }}
                />

                <Button
                    variant="outlined"
                    startIcon={<PlayArrowOutlined />}
                    onClick={onPlay}
                    sx={{
                        borderColor: '#E5E7EB',
                        color: '#374151',
                        textTransform: 'none',
                        fontSize: '14px',
                        fontWeight: 600,
                        height: '36px',
                        borderRadius: '8px',
                        px: 2,
                        '&:hover': {
                            borderColor: colors.button,
                            color: colors.button,
                            backgroundColor: '#fff',
                        },
                        '& .MuiButton-startIcon': {
                            mr: 0.5
                        }
                    }}
                >
                    Play
                </Button>

                {status === 'completed' && (
                    <Button
                        variant="outlined"
                        startIcon={<DescriptionOutlined />}
                        onClick={onTranscript}
                        sx={{
                            borderColor: '#E5E7EB',
                            color: '#374151',
                            textTransform: 'none',
                            fontSize: '14px',
                            fontWeight: 600,
                            height: '36px',
                            borderRadius: '8px',
                            px: 2,
                            '&:hover': {
                                borderColor: colors.button,
                                color: colors.button,
                                backgroundColor: '#fff',
                            },
                            '& .MuiButton-startIcon': {
                                mr: 0.5
                            }
                        }}
                    >
                        Transcript
                    </Button>
                )}

                <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Tooltip title="Edit Title">
                        <Box
                            onClick={onEdit}
                            sx={{
                                p: '6px',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                color: '#9CA3AF',
                                '&:hover': { color: colors.button, backgroundColor: '#F3F4F6' }
                            }}
                        >
                            <EditOutlined fontSize="small" />
                        </Box>
                    </Tooltip>
                    <Tooltip title="Delete">
                        <Box
                            onClick={onDelete}
                            sx={{
                                p: '6px',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                color: '#9CA3AF',
                                '&:hover': { color: '#EF4444', backgroundColor: '#FEE2E2' }
                            }}
                        >
                            <DeleteOutline fontSize="small" />
                        </Box>
                    </Tooltip>
                </Box>
            </Box>
        </Box>
    );
};

export default MeetingItemCard;
