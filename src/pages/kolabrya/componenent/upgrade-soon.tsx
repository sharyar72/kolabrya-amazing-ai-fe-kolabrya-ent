import { FaLock } from "react-icons/fa";
import { IoCloseSharp } from "react-icons/io5";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}
export const UpgradeSoon = ({ isOpen, onClose }: UpgradeModalProps) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full mx-4 relative">
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
        >
          <IoCloseSharp className="w-5 h-5" />
        </button>
        
        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <FaLock className="w-8 h-8 text-gray-400" />
        </div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-2 text-center font-ibm">
          Available Soon
        </h2>
        <p className="text-gray-500 mb-6 text-center font-ibm">
        This feature will be available soon.
        </p>
      
      </div>
    </div>
  );
};