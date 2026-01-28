import React from 'react';
interface NewMatterPopupProps {
    onClose: ()=>void;
    confirmFunction : ()=>void;
    loading : boolean;
}
const NewMatterPopup : React.FC<NewMatterPopupProps> = ({ onClose, confirmFunction , loading }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl p-6 w-[350px] text-center">
        <h2 className="text-xl text-slate-800 font-semibold mb-3">Start a New Matter?</h2>
        <p className="text-gray-600 mb-5">This will clear your existing conversation.</p>

        <div className="flex justify-between gap-4">
          <button
            onClick={onClose}
            className="flex-1 py-2 bg-slate-400 hover:bg-white rounded-md transition-colors"
          >
            Cancel
          </button>

          <button
            disabled={loading}
            onClick={confirmFunction}
            className="flex-1 py-2 bg-slate-800 text-white hover:bg-slate-700 rounded-md transition-colors"
          >
           {loading  ? "Starting" : " Start New"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewMatterPopup;
