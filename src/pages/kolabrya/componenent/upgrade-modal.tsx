import React from 'react';
import { FaLock } from 'react-icons/fa';
import { IoCloseSharp } from "react-icons/io5";
import { useKolabryaProcess } from '../useKolabryaProcess';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UpgradeModal = ({ isOpen, onClose }: UpgradeModalProps) => {
  const {setLimit} = useKolabryaProcess()
  const close = ()=>{
    setLimit(false)
    onClose()
  }
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full mx-4 relative">
        <button 
          onClick={close}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
        >
          <IoCloseSharp className="w-5 h-5" />
        </button>
        
        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <FaLock className="w-8 h-8 text-gray-400" />
        </div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-2 text-center font-ibm">
          Upgrade Required
        </h2>
        <p className="text-gray-500 mb-6 text-center font-ibm">
          This feature is only available on our premium plan. Upgrade now to unlock all features.
        </p>
        <button onClick={()=>window.open('https://www.kolabrya.com/multillmplans')} className="w-full px-6 py-2.5 bg-slate-800 text-white rounded-lg font-ibm text-sm font-medium hover:bg-blue-700 transition-colors">
          Upgrade Now
        </button>
      </div>
    </div>
  );
};