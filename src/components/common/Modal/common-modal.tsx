import React from "react";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";

interface CommonModalProps {
  open?: boolean;
  onClose: () => void;
  children: React.ReactNode;
  heading: string;
  bigPopup?: boolean;
  height?: number;
  warningText?: string;
  width?: number;
}

const CommonModal: React.FC<CommonModalProps> = ({
  heading,
  open,
  onClose,
  children,
  bigPopup,
  warningText,
  width,
  height,
}) => {
 

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-500 bg-opacity-75"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`relative bg-white rounded-lg shadow-xl transition-all transform ${
          bigPopup ? "w-full lg:w-[60%] md:w-[70%] sm:w-[90%]" : "max-w-[40%]"
        }`}
        style={{
          width: width ? `${width}%` : undefined, // Apply width dynamically
          height: height ? `${height}vh` : "auto",
          overflowY: height ? "scroll" : "auto",
        }}
      >
        {/* Modal Header */}
        <div className="border-b px-5 py-3 flex items-center justify-between">
          <p className="text-lg font-bold">{heading}</p>
          <CloseOutlinedIcon
            className="text-black cursor-pointer"
            onClick={onClose}
          />
        </div>

        {/* Warning Message */}
        {warningText && (
          <p className="text-right text-red-700 px-5 mt-2">{warningText}</p>
        )}

        {/* Modal Content */}
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};

export default CommonModal;
