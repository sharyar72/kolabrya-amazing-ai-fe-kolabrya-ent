import React from "react";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { IoDocumentTextOutline } from "react-icons/io5";
import { BsCheck2Circle } from "react-icons/bs";

interface CaseReportIntroSectionProps {
    isDraft?: boolean;
}

const CaseReportIntroSection: React.FC<CaseReportIntroSectionProps> = ({ isDraft = false }) => {
    const documentType = "Report";

    return (
        <div className="w-full flex flex-col items-center text-center  bg-white">
            {/* Top Icon */}
            <div className="flex items-center justify-center p-5 rounded-full bg-[#DBEAFE] mb-6">
                <IoDocumentTextOutline size={40} className="text-[#155DFC]" />
            </div>

            {/* Heading */}
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Generate Your Case {documentType}
            </h2>
            <p className="text-gray-600 max-w-2xl">
                Click the "Generate {documentType}" button in the left panel to create a comprehensive report of this case using AI.
            </p>

            {/* Feature Card */}
            <div className="w-full max-w-2xl bg-gray-50 border border-gray-200 rounded-xl p-6 mt-8 text-left">
                <h3 className="font-medium text-gray-900 mb-4">
                    What you'll get:
                </h3>
                <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                        <BsCheck2Circle className="text-[#4A5565] mt-1" />
                        <div>
                            <p className="font-medium">Comprehensive Analysis</p>
                            <p className="">The AI will review all provided documents and extract relevant information in accordance with your instructions</p>
                        </div>

                    </li>
                    <li className="flex items-start gap-3">
                        <BsCheck2Circle className="text-[#4A5565] mt-1" />
                        <div>
                            <p className="font-medium">Structured {documentType}</p>
                            <p className="">sContent will be organized into clearly defined sections based on the instructions you provided</p>
                        </div>

                    </li>
                    <li className="flex items-start gap-3">
                        <BsCheck2Circle className="text-[#4A5565] mt-1" />
                        <div>
                            <p className="font-medium">Source References</p>
                            <p className="">Every claim linked to specific documents and pages for easy verification</p>
                        </div>

                    </li>

                </ul>
            </div>

            {/* Time Indicator */}
            <div className="w-[66%] mt-6 bg-gray-50 border border-gray-200 rounded-lg px-5 py-3">
                <div className="flex  items-center gap-3 ">
                    <AccessTimeIcon className="text-gray-600" />
                    <span className="text-gray-700 text-sm">
                        Processing time: <strong>15-30 minutes</strong>
                    </span>
                </div>
                <p className="text-[#4A5565] text-left mt-2 text-sm">You can continue working on other tasks in the meantime.</p>
            </div>
        </div>
    );
};

export default CaseReportIntroSection;
