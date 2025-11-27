import { AiOutlineInfoCircle } from "react-icons/ai";

export default function FileTagNotice() {
  return (
    <div className="flex items-start gap-2 rounded-md border border-yellow-200 bg-yellow-50 p-3">
      <AiOutlineInfoCircle className="text-yellow-500 text-lg mt-0.5" />
      <p className="text-sm text-gray-800">
        <span className="font-semibold">Please tag your files:</span>{" "}
        Review the category assigned to each file below. You can change the
        category using the dropdown menu next to each file.
      </p>
    </div>
  );
}
