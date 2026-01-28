import React, { useEffect, useState } from "react";
import { HttpService } from "services/httpservice";
import { useNavigate } from "@reach/router";
import { toast } from "react-toastify";

interface ProcessingModalProps {
  onClose: () => void;
  text?: string;
  caseUuid?: string;
}

const ProcessingModal: React.FC<ProcessingModalProps> = ({ onClose, text, caseUuid }) => {
  const [reportStatus, setReportStatus] = useState<number>(0);
  const navigate = useNavigate();

  console.log("ProcessingModal rendered - caseUuid:", caseUuid);

  useEffect(() => {
    if (!caseUuid) {
      console.log("No caseUuid provided in useEffect");
      return;
    }

    console.log("Starting polling for caseUuid:", caseUuid);
    let intervalId: NodeJS.Timeout;

    const checkReportStatus = async () => {
      try {
        console.log("Checking report status at:", new Date().toLocaleTimeString());
        const response = await HttpService.CoreApiGet(`inc-case/get-case/${caseUuid}`);
        const status = response?.data?.body?.[0]?.reportStatus;
        console.log("Report status:", status);
        setReportStatus(status);

        // reportStatus: null = Normal, 0 = Processing, 1 = Completed, 2 = Failed
        // When reportStatus becomes 1 (completed), navigate to Summary Viewer
        if (status === 1) {
          console.log("Report status is 1 (completed), navigating to Summary Viewer");
          clearInterval(intervalId);
          onClose(); // Close the modal
          navigate(`/insurance/mysummaries/${caseUuid}`);
        } else if (status === 2) {
          // If failed, stop polling and close modal
          console.log("Report status is 2 (failed), stopping polling");
          clearInterval(intervalId);
          onClose();
          toast.error("Summary generation failed. Please try again.");
        }
      } catch (error) {
        console.error("Error checking report status:", error);
      }
    };

    // Initial check
    checkReportStatus();

    // Poll every 15 seconds
    intervalId = setInterval(checkReportStatus, 15000);
    console.log("Interval started with ID:", intervalId);

    // Cleanup on unmount
    return () => {
      console.log("Cleaning up interval:", intervalId);
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [caseUuid]); // Removed navigate and onClose from dependencies to prevent re-renders

  // Don't render if no caseUuid
  if (!caseUuid) {
    console.log("Not rendering modal - no caseUuid");
    return null;
  }

  return (
    <>
      {/* Warning Banner - Fixed at top */}
      <div className="fixed top-0 left-0 right-0 bg-yellow-50 border-l-4 border-yellow-400 p-4 mx-auto mt-4 rounded-md max-w-3xl shadow-md z-50">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800">Processing in progress</h3>
            <p className="mt-1 text-sm text-yellow-700">
              Please do not switch tabs within this case. You can use the back button to exit, or open a new browser tab to multitask.
            </p>
          </div>
        </div>
      </div>

      {/* Overlay with loader - centered */}
      <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center z-40">
        <div className="flex flex-col items-center justify-center">
          {/* Logo */}
          <div className="mb-8">
           <img src="/images/kolabryaLogo.png" alt="Kolabrya Logo" height={30} />
          </div>

          {/* Spinner */}
          <div className="mb-6">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>

          {/* Processing Text with Dancing Dots */}
          <h2 className="text-2xl font-semibold text-gray-700 mb-8 inline-flex items-center justify-center">
            <span>Processing</span>
            <span className="inline-flex gap-1 ml-2">
              <span className="animate-bounce inline-block" style={{ animationDelay: '0s', animationDuration: '1s' }}>·</span>
              <span className="animate-bounce inline-block" style={{ animationDelay: '0.2s', animationDuration: '1s' }}>·</span>
              <span className="animate-bounce inline-block" style={{ animationDelay: '0.4s', animationDuration: '1s' }}>·</span>
            </span>
          </h2>


          {/* Status Messages */}
          <div className="space-y-3 mb-8 text-center">
            <p className="text-base text-gray-600">Generating</p>
            <p className="text-sm text-gray-400">Extracting medical data...</p>
            <p className="text-sm text-gray-400">Processing files</p>
          </div>

          {/* Email Notification Box */}
          <div className="max-w-md w-full mx-4 p-6 border-2 border-gray-300 rounded-lg bg-white shadow-lg">
            <div className="flex items-center justify-center mb-2">
              <svg className="w-6 h-6 text-gray-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-800">Email Notification Enabled</h3>
            </div>
            <p className="text-center text-gray-600">You will receive an email when the summary is ready</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProcessingModal;