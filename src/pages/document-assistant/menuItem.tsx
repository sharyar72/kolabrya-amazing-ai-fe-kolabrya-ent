import { CircularProgress } from '@mui/material';
import React, { useState, useEffect } from 'react';


// Define interfaces for case data and single case data
// interface Case {
//   caseUuid: string;
//   caseName: string;
// }

interface SingleCase {
  fileName: string;
}

interface MenuProps {
  casesData: any;
  getSingleCase: (caseUuid: string) => void;
  loading: boolean;
  singleCaseLoading: boolean;
  singleCaseData: SingleCase[];
}

// Menu Component
const Menu: React.FC<MenuProps> = ({ casesData, getSingleCase, loading, singleCaseLoading, singleCaseData }) => {
  const [selectedCase, setSelectedCase] = useState<string | null>(null);

  return (
    <div className="flex max-h-[200px] overflow-y-auto relative">
      {/* Navigation Menu */}
      <div className="bg-gray-100  w-[50%] overflow-y-auto border-r border-gray-300">
        {/* <h2 className="text-lg font-bold mb-4">Cases</h2> */}
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <CircularProgress size={30} />
          </div>
        ) : (
          <div>
            {casesData?.length ? (
              casesData.map((e : any) => (
                <p
                  key={e.caseUuid}
                  onClick={() => {
                    setSelectedCase(e.caseUuid);
                    getSingleCase(e.caseUuid);
                  }}
                  className={`p-2 cursor-pointer hover:bg-gray-200 ${selectedCase === e.caseUuid ? 'bg-gray-300' : ''}`}
                >
                  {e.caseName}
                </p>
              ))
            ) : (
              <p>No cases available</p>
            )}
          </div>
        )}
      </div>

      {/* Details Section */}
      <div className="bg-white p-4 flex-grow overflow-y-auto ">
        {/* <h2 className="text-lg font-bold mb-4">Case Details</h2> */}
        {singleCaseLoading ? (
          <div className="flex justify-center items-center h-full">
            <CircularProgress size={30} />
          </div>
        ) : (
          <div>
            {singleCaseData?.length ? (
              singleCaseData.map((e) => (
                <div key={e.fileName} className="p-2 border-b border-gray-300">
                  {e.fileName}
                </div>
              ))
            ) : (
              <p>Select a case to see details</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
export default Menu ; 