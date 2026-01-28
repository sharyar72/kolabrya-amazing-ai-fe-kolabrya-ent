import { AiOutlineInfoCircle } from "react-icons/ai";
import { MdOutlineFileUpload } from "react-icons/md";

export default function QuickUploadInstructions() {
  return (
   <div className="p-4">
     <div className="w-full rounded-xl border border-gray-200 bg-white shadow-sm p-4 mt-4">
      <div className="flex items-center gap-2 mb-2">
        <MdOutlineFileUpload className="text-blue-500 text-lg" />
        <h2 className="text-sm font-semibold text-gray-800">
          Quick Upload Instructions
        </h2>
      </div>
      <ul className="list-disc pl-6 space-y-1 text-sm text-gray-600">
        <li>
          Click any category folder to upload files 
        </li>
        <li>
          Drag and drop files directly onto category folders for faster bulk uploads
        </li>
       
      </ul>
    </div>
   </div>
  );
}
