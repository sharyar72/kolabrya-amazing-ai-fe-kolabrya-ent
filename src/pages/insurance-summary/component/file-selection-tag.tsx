import { AiOutlineInfoCircle } from "react-icons/ai";

export default function FileSelectionNotice() {
    return (
        <div className="flex items-start gap-2 rounded-md border border-yellow-200 bg-yellow-50 p-3 mb-2">
            <AiOutlineInfoCircle className="text-yellow-500 text-lg mt-0.5" />
            <p className="text-sm text-gray-800">
                <span className="font-semibold">Files Selection:</span>{" "}
                Select only the files you want to generate a summary with
            </p>
        </div>
    );
}
