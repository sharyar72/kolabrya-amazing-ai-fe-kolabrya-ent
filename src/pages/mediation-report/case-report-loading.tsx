import React from "react";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { IoDocumentTextOutline } from "react-icons/io5";
import { FiMessageCircle } from "react-icons/fi";

interface CaseReportLoadingProps {
    isDraft?: boolean;
}

const CaseReportLoading: React.FC<CaseReportLoadingProps> = ({ isDraft = false }) => {
    const documentType = isDraft ? "Draft" : "Report";

    return (
        <div className="w-full flex flex-col items-center bg-white">
            {/* Inline CSS for animation */}
            <style>
                {`
                @keyframes dots {
                    0% { content: ''; }
                    33% { content: '.'; }
                    66% { content: '..'; }
                    100% { content: '...'; }
                }

                .dot-loading::after {
                    content: '';
                    animation: dots 1.5s steps(3, end) infinite;
                }
            `}
            </style>

            {/* Top Icon */}
            <div className="flex items-center justify-center p-5 mb-6">
                <img src="/svg/dashboard-logo.svg" className="w-32 h-32" />
            </div>

            {/* Heading */}
            <h2 className="text-2xl font-semibold text-gray-900 mb-2 text-center">
                Generating Your {documentType}<span className="dot-loading"></span>
            </h2>
            <p className="text-gray-600 max-w-xl text-center">
                AI is analyzing your case documents and creating a comprehensive legal {documentType.toLowerCase()}...
                {/* <span className="dot-loading"></span> */}
            </p>

            {/* Time Indicator */}
            {/* <div className="w-[80%] mt-6 bg-gray-50 border border-gray-200 rounded-lg px-5 py-3">
                <div className="flex items-start gap-3">
                    <FiMessageCircle className="text-gray-600 mt-1" />
                    <div>
                        <span className="text-gray-700 font-medium text-left">
                            Email Notification Enabled
                        </span>
                        <p className="text-[#4A5565] max-w-xl mt-2 text-sm text-left">
                            This process typically takes 10-15 minutes. You'll receive an email notification when your report is ready. Feel free to work on other tasks.
                        </p>
                    </div>
                </div>
            </div> */}
        </div>
    );
};

export default CaseReportLoading;
