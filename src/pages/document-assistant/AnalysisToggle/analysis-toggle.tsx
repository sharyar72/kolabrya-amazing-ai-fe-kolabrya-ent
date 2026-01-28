import React from 'react';
import { Box, Button } from '@mui/material';

interface AnalysisToggleProps {
  activeTab: string;
  handleTabChange: (newValue: string) => void;
  tabs : {value:string,label:string}[];
}

const AnalysisToggle: React.FC<AnalysisToggleProps> = ({tabs, activeTab, handleTabChange }) => {
  

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 0.5 }}>
      <Box
        sx={{
          backgroundColor: '#F0F0F0',
          borderRadius: '8px',
          padding: '0.5px',
          display: 'flex',
          boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.2)',
        }}
      >
        {tabs.map(({ value, label }) => (
          <Button
            key={value}
            onClick={() => handleTabChange(value)}
            sx={{
              backgroundColor: activeTab === value ? '#007ACC' : '#F7F7F7',
              borderRadius: '6px',
              border: activeTab === value ? '1px solid #007ACC' : '1px solid #CCC',
              color: activeTab === value ? 'white' : '#555',
              fontSize: '12px',
              minWidth: '100px',
              margin: '0 1px',
              height: '30px',
              boxShadow: activeTab !== value ? '0px 1px 2px rgba(0, 0, 0, 0.1)' : 'none',
              '&:hover': {
                backgroundColor: activeTab !== value ? '#E0E0E0' : undefined,
              },
              transition: 'background-color 0.2s, box-shadow 0.2s, border 0.2s',
              transform: 'translateY(0)', // Ensures uniform alignment for all buttons
            }}
          >
            {label}
          </Button>
        ))}
      </Box>
    </Box>
  );
};

export default AnalysisToggle;