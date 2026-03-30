import { useEffect, useState } from "react";

interface ProgressBarProps {
    resetTrigger?: boolean;
    triggerFalse?: () => void;
    interval?: number;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ interval, resetTrigger, triggerFalse }) => {
    const [percentage, setPercentage] = useState<number>(0);
    let intervalId: NodeJS.Timeout | undefined;
    const timeLimit = Number(import.meta.env.VITE_TIME_LIMIT);
    console.log({ timeLimit } , "🚀 ~ file: index.tsx:9 ~ ProgressBar ~ timeLimit:");
    console.log("checling sonsolce");
    

    useEffect(() => {
        const resetProgressBar = () => {
            setPercentage(0);
            triggerFalse?.();
        };
        

        if (resetTrigger) {
            resetProgressBar();
        } else {
            intervalId = setInterval(() => {
                setPercentage(prevPercentage => (prevPercentage < 100 ? prevPercentage + 1 : 100));
            }, interval ?? timeLimit); // Adjust the interval as needed
        }

        return () => {
            clearInterval(intervalId);
        };
    }, [resetTrigger, triggerFalse, interval]);

    return (
        <div className="p-15">
            <div className="w-full bg-gray-200 rounded-full dark:bg-gray-700">
                <div
                    className="bg-blue-600 my-2 text-base font-medium text-blue-100 text-center p-1 px-2 leading-none rounded-full"
                    style={{ width: `${percentage}%` }}
                >
                </div>
            </div>
            {percentage}%
        </div>
    );
}

export default ProgressBar;
