import * as React from 'react';
import LinearProgress, { LinearProgressProps } from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import { linearProgressClasses } from '@mui/material/LinearProgress';

// Styled LinearProgress
const BorderLinearProgress = styled(LinearProgress)(({ theme }) => ({
  height: 10,
  borderRadius: 20, // Matches the border radius in the inline style
  [`&.${linearProgressClasses.colorPrimary}`]: {
    backgroundColor: theme.palette.grey[200],
    ...(theme.palette.mode === 'dark' && {
      backgroundColor: theme.palette.grey[800],
    }),
  },
  [`& .${linearProgressClasses.bar}`]: {
    borderRadius: 20, // Matches the border radius in the inline style
    backgroundColor: '#0068B4',
    ...(theme.palette.mode === 'dark' && {
      backgroundColor: '#0068B4',
    }),
  },
}));

// LinearProgressWithLabel Component
export const LinearProgressWithLabel = (
  props: LinearProgressProps & { value: number }
) => {
  return (
    <Box>
      <Typography sx={{ textAlign: 'center' , fontSize : "18px" , fontWeight : 700 }}>{`${Math.round(
        props.value
      )}%`} <span className='text-[10px] text-[#6f6f6f]'> Completed</span></Typography>
      <Box sx={{ width: '100%', mr: 1 }}>
        {/* Use the styled BorderLinearProgress */}
        <BorderLinearProgress variant="determinate" {...props} />
      </Box>
    </Box>
  );
};
