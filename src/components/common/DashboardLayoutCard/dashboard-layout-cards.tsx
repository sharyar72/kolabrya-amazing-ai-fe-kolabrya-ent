import React, { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import colors from 'styles/color';
import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate } from '@reach/router';
import { LinearProgressWithLabel } from '../LinerProgress/linear-progress';

interface DashboardLayoutCardProps {
  title: string;
  children: React.ReactNode;
  caseLibrary?: boolean;
  height?: number;
  buttonContent?: ReactNode;
  padding?: number;
  startingContent?: ReactNode
  align?: boolean
  backArrow?: boolean
  backArrowClick?: () => void | null;
  backgroundColor? :string 
  // progressValue?: number
}

const DashboardLayoutCard: React.FC<DashboardLayoutCardProps> = ({
  title,
  children,
  caseLibrary,
  height,
  buttonContent,
  padding,
  startingContent,
  align,
  backArrow,
  backArrowClick,
  backgroundColor
  
  // progressValue

}) => {
  const navigate = useNavigate()
  return (
    <Box className="rounded-md h-full flex flex-col">
      <Box className={`${backgroundColor ? `bg-[${backgroundColor}]` : `bg-[${colors.secondary}]`} flex justify-between items-center p-4 rounded-t-xl`}>
        {caseLibrary && startingContent ? startingContent : caseLibrary ? (
          <FaArrowLeftLong
            onClick={backArrowClick ? backArrowClick : () => navigate(-1)}
            className="text-white text-2xl cursor-pointer mr-4"
          />
        ) : null}

        <Typography
          sx={{
            textAlign: (caseLibrary || align) ? "center" : "left",
            fontSize: "20px",
            fontWeight: 600,
            color: "#fff",
            width: (caseLibrary || align) ? "100%" : "auto", // Ensure full width when centering
            display: backArrow ? "flex" : "block",
            alignItems: backArrow ? "center" : "flex-start",
            // justifyContent: "center",
          }}
        >
          {
            backArrow ? (
              <FaArrowLeftLong
                onClick={backArrowClick}
                className="text-white text-2xl cursor-pointer mr-4"
              />
            ) : null
          }
          {title}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {/* {progressValue !== undefined && (
            <Box sx={{ width: '180px' }}>
              <LinearProgressWithLabel value={progressValue} />
            </Box>
          )} */}
          {buttonContent ? buttonContent : null}
        </Box>
      </Box>

      <Box
        className={`bg-[#fff]  overflow-y-auto rounded-b-xl flex-grow`}
        padding={padding ? `${padding}px` : '40px'}
        sx={{ height: `${height}vh `, maxHeight: `${height}vh` }}
      >
        <div className='mb-5'>
          {children}
        </div>
      </Box>
    </Box>

  );
};

export default DashboardLayoutCard;
