import React from 'react';
import { styled } from '@mui/material/styles';
import LinearProgress, { linearProgressClasses } from '@mui/material/LinearProgress';

const BorderLinearProgress = styled(LinearProgress)(({ theme }) => ({
  height: 10,
  borderRadius: 5,
  [`&.${linearProgressClasses.colorPrimary}`]: {
    backgroundColor: theme.palette.grey[200],
    ...theme.applyStyles('dark', {
      backgroundColor: theme.palette.grey[800],
    }),
  },
  [`& .${linearProgressClasses.bar}`]: {
    borderRadius: 5,
    backgroundColor: '#0F111A',
    ...theme.applyStyles('dark', {
      backgroundColor: '#308fe8',
    }),
  },
}));

interface ResponseItem {
  response_id: string | null;
  assistant_key: string;
  content: string;
  source_type: string;
  relevance_score?: number | null;
  accuracy_score?: number | null;
  completeness_score?: number | null;
  overall_score?: number | null;
  web_link?: string[];
  [key: string]: any;
}

interface MsgData {
  requestUuid: string;
  response: ResponseItem[];
  userQuery: string;
  status: number;
}


const knownMetricConfigs: { [key: string]: { name: string; bgColor?: string } } = {
  relevance_score: { name: 'Relevance', bgColor: 'bg-[#f0f4f8]' },
  accuracy_score: { name: 'Accuracy', bgColor: 'bg-[#e2e8f0]' },
  completeness_score: { name: 'Completeness', bgColor: 'bg-[#f0f4f8]' },
  overall_score: { name: 'Overall', bgColor: 'bg-[#e2e8f0]' },
};

const nonMetricKeys = new Set<string>([
  'response_id',
  'assistant_key',
  'content',
  'source_type',
  'web_link',
]);

const getModelHeaderName = (key: string): string => {
    if (!key) return 'Unknown Model'; 
    return key;
};

const formatScore = (score: number | null | undefined | string): string => {
    if (score === undefined || score === null || score === '') {
        return 'N/A';
    }
    const num = Number(score);
    if (isNaN(num)) {
        return String(score);
    }
    return `${num.toFixed(1)}/10`;
};

const formatMetricKeyToName = (key: string): string => {
  return key
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};


export const ResultsSummaryTable = ({ msgData }: { msgData: MsgData }) => {
  if (!msgData?.response || msgData?.response?.length === 0) {
    return <div className="text-gray-500">No response data available.</div>;
  }

  const modelDataMap = new Map<string, ResponseItem>();
  const modelOrder: string[] = [];

  msgData.response.forEach((res) => {
    if (res?.assistant_key && typeof res.assistant_key === 'string' && res.assistant_key.trim() !== '') {
      const modelKey = res.assistant_key;
      if (!modelDataMap.has(modelKey)) {
        modelDataMap.set(modelKey, res); 
        modelOrder.push(modelKey);    
      }
    } else {
        console.warn("Response item missing valid assistant_key:", res);
  
    }
  });


  const presentMetricKeys = new Set<string>();
  msgData?.response?.forEach(item => {
    if (!item) return;
    Object.keys(item)?.forEach(key => {
      if (!nonMetricKeys.has(key) && item[key] !== undefined && item[key] !== null) {
        presentMetricKeys.add(key);
      }
    });
  });

  const sortedMetricKeys = Array.from(presentMetricKeys);

  const metricsToRender = sortedMetricKeys?.length ?  sortedMetricKeys.map((key, index) => {
    const config = knownMetricConfigs[key];
    return {
      key: key,
      name: config?.name || formatMetricKeyToName(key),
      bgColor: config?.bgColor || (index % 2 === 0 ? 'bg-[#f0f4f8]' : 'bg-[#e2e8f0]'),
    };
  }) : [];


  const isSingleModel = modelOrder?.length === 1;
  const singleModelName = isSingleModel ? modelOrder[0] : '';

  if (metricsToRender?.length === 0 && modelOrder?.length > 0) {

     return <div className="text-gray-500">Models detected, but no metric scores found in the response.</div>;

  } else if (metricsToRender?.length === 0 && modelOrder?.length === 0){
     return <div className="text-gray-500">No valid response data or metrics found.</div>;
  }


  return (
    <div className="group relative w-full">
      <p className='text-white text-sm mt-1'>Reliability</p>
      <BorderLinearProgress sx={{mt:1}} variant="determinate" value={50} />
      <p className='text-white text-sm  mt-1'>Completeness</p>
      <BorderLinearProgress sx={{mt:1}} variant="determinate" value={60} />
      <p className='text-white text-sm mt-1'>Clarity</p>
      <BorderLinearProgress sx={{mt:1}} variant="determinate" value={70} />
      {/* <div className="w-full rounded-lg overflow-hidden shadow border border-gray-200">
        <table className="w-full text-sm font-mono border-collapse">
          <thead>
            <tr className="bg-[#0b5f7e] text-white">
              <th className={`p-2 text-left font-semibold ${isSingleModel ? 'w-1/3 border-r border-gray-300' : 'w-1/4 border-r border-gray-300'}`}>
                Metric
              </th>
              {modelOrder?.map((modelKey, index) => (
                <th
                  key={modelKey}
                  className={`p-2 text-center font-semibold ${isSingleModel ? 'w-2/3' : (index < modelOrder.length - 1 ? 'border-r border-gray-300' : '')}`}
                >
                  {getModelHeaderName(modelKey)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {metricsToRender?.length ? metricsToRender?.map((metric) => {
              return (
                <tr key={metric?.key} className={metric?.bgColor}>
               
                  <td className={`p-2 font-medium text-gray-700 ${isSingleModel ? 'w-1/3 border-r border-gray-300' : 'w-1/4 border-r border-gray-300'}`}>
                    {metric?.name}
                  </td>

                  {modelOrder?.map((modelKey, index) => {
                     const modelResponseData = modelDataMap?.get(modelKey);
                     const score = modelResponseData ? modelResponseData[metric?.key] : undefined;

                     return (
                       <td
                         key={`${metric?.key}-${modelKey}`}
                         className={`p-2 text-center text-gray-800 ${
                            isSingleModel ? 'w-2/3' : (index < modelOrder?.length - 1 ? 'border-r border-gray-300' : '')
                         }`}
                       >
                         {formatScore(score)}
                       </td>
                     );
                  })}
                </tr>
              );
            }) : null}
          </tbody>
        </table>
      </div> */}
    </div>
  );
};