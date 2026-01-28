import React from 'react';
import { FaLock } from 'react-icons/fa';
import { IoCloseSharp } from "react-icons/io5";
import { useKolabryaProcess } from '../useKolabryaProcess';
import { Divider, Typography } from '@mui/material';

interface UpgradeModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const UpgradeGmailModal = ({ isOpen, onClose }: UpgradeModalProps) => {
    const { setLimit } = useKolabryaProcess();

    const close = () => {
        setLimit(false);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-[40%]  mx-4 relative animate-fade-in">
                
                {/* Header */}
                <div className="flex border-b px-5 py-3 items-center justify-between ">
                    <div className="flex items-center gap-2">
                        
                        <Typography variant="h6" className="!font-semibold">
                            Upgrade Required
                        </Typography>
                    </div>
                    <button
                        onClick={close}
                        className="text-gray-500 hover:text-red-600 transition-colors"
                        aria-label="Close modal"
                    >
                        <IoCloseSharp className="w-6 h-6" />
                    </button>
                </div>

                {/* <Divider sx={{background : "grey" , height : "1px"}}/> */}

                {/* Body */}
                <div className="p-5 ">
                     <Typography>To access this feature, please contact Kolabrya at <a className="text-blue-600 underline" href="https://mail.google.com/mail/?view=cm&fs=1&tf=1&to=info@kolabrya.com" target="blank">info@kolabrya.com</a> </Typography>
                </div>
            </div>
        </div>
    );
};
