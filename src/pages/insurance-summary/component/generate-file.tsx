import { AiOutlineInfoCircle } from "react-icons/ai";

export default function GenerateFilePopup() {
    return (
        <div className="flex w-full items-start gap-2 rounded-md border border-[#99A1AF] bg-[#F9FAFB] p-3 mb-4">
            <AiOutlineInfoCircle className="text-lg mt-0.5" />
            <p className="text-sm text-gray-800">
                <span className="font-semibold">Ready to generate summary? </span>{" "} <br />
                Please verify all files above have the correct category tags before proceeding. This ensures accurate AI-powered analysis.
            </p>
        </div>
    );
}
