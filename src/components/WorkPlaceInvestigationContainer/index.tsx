import React from 'react'
import colors from 'styles/color';

interface WorkPlaceInvestigationContainerProps {
    onClose: () => void;
    addCase: () => void;
}

const WorkPlaceInvestigationContainer: React.FC<WorkPlaceInvestigationContainerProps> = ({ onClose, addCase }) => {
    return (
        <div className="bg-white w-full h-full flex flex-col">
            <div className="flex flex-col justify-center items-center p-8 flex-grow">
                <div className="text-center mb-12 max-w-3xl">
                    <p className="text-lg">Select Either "Workplace Investigation" or "Law (All practice areas)" to begin your case</p>
                </div>

                <div className='flex justify-center gap-4 items-center mt-4'>
                    <button
                        onClick={() => {
                            // onClose();
                            addCase();
                        }}
                        className={`bg-[${colors.button}] text-white px-8 py-3 rounded-full text-lg font-medium hover:bg-opacity-90 transition-all duration-200`}
                    >
                        Investigation
                    </button>
                    <button
                        disabled
                        className={`bg-slate-500 text-white px-8 py-3 rounded-full text-lg font-medium opacity-70 cursor-not-allowed`}
                    >
                        Litigation/Law
                    </button>
                </div>
            </div>
        </div>
    )
}

export default WorkPlaceInvestigationContainer