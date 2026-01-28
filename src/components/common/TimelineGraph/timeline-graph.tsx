
import { Tooltip } from '@mui/material';
import React, { ReactNode, useEffect, useRef, useState } from 'react';
import { FaArrowRight, FaCalendar, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { formatDate } from 'utils/functions';
import YAML from 'yaml';


interface DataProps {
  date: string;
  event: string;
}
interface EventProps {
  data: any;
}
const TimelineGraph: React.FC<EventProps> = ({ data }) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -300 : 300;
      scrollRef.current.scrollLeft += scrollAmount;
    }
  };
  

  const [parsedData, setParsedData] = useState<DataProps[]>([]);


  useEffect(() => {
    try {
      // Parse the YAML string
      const graphData = YAML.parse(data);
      setParsedData(graphData);
    } catch (e) {
      console.error('Error parsing YAML:', e);
    }
  }, [data]);



  return (
    <div className="w-full mx-auto p-8 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl shadow-2xl">
      {Array.isArray(parsedData) ? (
        <div className="relative">
          {/* Left Scroll Button */}
          <button
            onClick={() => scroll('left')}
            className="absolute -left-6 top-1/2 transform -translate-y-1/2 z-20 bg-white rounded-full p-3 shadow-2xl hover:bg-blue-50 transition-all duration-300 border border-gray-100"
          >
            <FaChevronLeft className="w-5 h-5 text-blue-600" />
          </button>

          {/* Right Scroll Button */}
          <button
            onClick={() => scroll('right')}
            className="absolute -right-6 top-1/2 transform -translate-y-1/2 z-20 bg-white rounded-full p-3 shadow-2xl hover:bg-blue-50 transition-all duration-300 border border-gray-100"
          >
            <FaChevronRight className="w-5 h-5 text-blue-600" />
          </button>

          {/* Scrollable Timeline */}
          <div
            ref={scrollRef}
            className="overflow-x-auto hide-scrollbar"
            style={{ scrollBehavior: 'smooth', width: '100%' }}
          >
            <div className="relative flex items-center space-x-8 px-6 min-w-max">
              {/* Timeline Line */}
              <div className="absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-[#003864] via-[#004b77] to-[#003864] transform -translate-y-1/2 rounded-full z-0"></div>

              {/* Timeline Items */}
              {parsedData.map((item, index) => (
                <Tooltip key={index} title={item.event || "No event"}>
                  <div
                    className="relative flex flex-col items-center z-10 text-center"
                    style={{ minWidth: '120px' }}
                  >
                    {/* Date Above Line */}
                    <div className="mb-4 bg-white text-sm font-medium text-gray-700 px-4 py-2 rounded-full shadow-lg">
                      {item.date ? (item.date) : "No Date"}
                    </div>

                    {/* Circle on Timeline */}
                    <div className="absolute top-1/2 transform -translate-y-1/2 w-4 h-4 bg-gradient-to-r from-[#003864] via-[#004b77] to-[#003864] rounded-full flex items-center justify-center shadow-md">
                      <div className="absolute w-10 h-10 bg-blue-200 rounded-full opacity-0 group-hover:opacity-40 transition-opacity duration-200"></div>
                    </div>

                    {/* Event Below Line */}
                    <div className="text-xs mt-10 font-bold text-gray-800 max-w-[120px]">
                      {item.event && typeof item.event === 'string' ?
                        item.event.length > 30 ? `${item.event.substring(0, 35)}...` : item.event
                        : 'No event'}
                    </div>
                  </div>
                </Tooltip>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className='text-center'>{typeof data === "string" || React.isValidElement(data) ? data : "No Record Found"}</p>
      )}
    </div>
  );
};



export default TimelineGraph;