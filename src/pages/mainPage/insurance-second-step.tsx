import Loader from 'components/common/Loader/loader';
import React, { useEffect, useState } from 'react';
import { RoomService } from 'services/roomservice';
import colors from 'styles/color';
import { motion } from 'framer-motion';

interface InsuranceProps {
  onSelect: (e: string, id?: string) => void;
}

const Insurance: React.FC<InsuranceProps> = ({ onSelect }) => {
  const [promptData, setPromptData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const getPrompt = async () => {
    try {
      setLoading(true);
      const { data } = await RoomService.GetInsuranceFormOption();
      setPromptData(data?.body || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getPrompt();
  }, []);

  return (
    <div className="w-full flex flex-col items-center">
      {/* Back Button */}
      <button
        onClick={() => onSelect('home')}
        className="group self-start flex items-center gap-2 text-gray-700 mb-8 px-3 py-2 rounded-full hover:bg-gray-100 transition-all duration-300"
      >
        <svg
          className="group-hover:-translate-x-1 transition-transform duration-300"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 12H5"></path>
          <path d="M12 19L5 12L12 5"></path>
        </svg>
        <span className="text-sm font-medium tracking-wide">Back</span>
      </button>

      {/* Content */}
      <div className="flex justify-center items-center min-h-[55vh] w-full">
        {loading ? (
          <Loader />
        ) : promptData?.length ? (
          <div className="w-full max-w-6xl px-6">
            <h2 className="text-center text-3xl sm:text-4xl font-semibold text-[#0A2647] mb-12 tracking-tight">
              Choose your case type to get started
            </h2>

            <div className="grid gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {promptData.map((e: any, i: number) => {
                const isActive = activeKey === e?.key;
                return (
                  <motion.button
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.1 }}
                    onClick={() => {
                      setActiveKey(e?.key);
                      onSelect(e?.key, e?.requestuuid);
                    }}
                    key={e?.key}
                    className={`relative group rounded-2xl p-6 text-lg font-medium transition-all duration-300 border shadow-md overflow-hidden backdrop-blur-sm
                      ${
                        isActive
                          ? 'bg-gradient-to-br from-[#0A2647] via-[#003864] to-[#001E3C] text-white border-transparent scale-[1.05]'
                          : 'bg-white text-[#0A2647] border-gray-200 hover:border-[#003864] hover:shadow-xl hover:scale-[1.03]'
                      }
                    `}
                  >
                    {/* Accent Ribbon */}
                    <div
                      className={`absolute top-0 left-0 w-[4px] h-full rounded-l-2xl transition-all duration-300 ${
                        isActive
                          ? 'bg-[#003864]'
                          : 'bg-transparent group-hover:bg-[#003864]'
                      }`}
                    />

                    {/* Glow layer */}
                    <div
                      className={`absolute inset-0 rounded-2xl transition-all duration-500 pointer-events-none ${
                        isActive
                          ? 'opacity-30 bg-white/20 blur-xl'
                          : 'opacity-0 group-hover:opacity-10 bg-[#003864]/20 blur-md'
                      }`}
                    />

                    {/* Icon */}
                    {/* <div
                      className={`relative z-10 mb-4 w-12 h-12 flex items-center justify-center rounded-full border ${
                        isActive
                          ? 'border-[#003864] bg-[#003864]/10 text-[#003864]'
                          : 'border-[#003864]/30 text-[#003864] group-hover:border-[#003864] group-hover:text-[#003864]'
                      }`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-6 h-6"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 6v6l4 2"
                        />
                      </svg>
                    </div> */}

                    {/* Title */}
                    <h3
                      className={`relative z-10 text-xl font-semibold mb-2 ${
                        isActive ? 'text-white' : 'text-[#0A2647]'
                      }`}
                    >
                      {e?.label}
                    </h3>

                    {/* Subtext */}
                    <p
                      className={`relative z-10 text-sm ${
                        isActive ? 'text-gray-200' : 'text-gray-500'
                      }`}
                    >
                      {/* Explore options tailored to your legal coverage. */}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </div>
        ) : (
          <span className="text-gray-500 text-lg">No options found</span>
        )}
      </div>
    </div>
  );
};

export default Insurance;
