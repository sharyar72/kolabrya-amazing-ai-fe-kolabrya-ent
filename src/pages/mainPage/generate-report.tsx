import Loader from 'components/common/Loader/loader'
import CommonModal from 'components/common/Modal/common-modal'
import UserInput from 'components/userInput/userInput'
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import ReactMarkdown from 'react-markdown';
import { HttpService } from 'services/httpservice'
import colors from 'styles/color'
import { FaArrowLeft } from 'react-icons/fa'
import { useNavigate, useParams } from '@reach/router'
import { Box, Typography } from '@mui/material'
import ProgressBar from 'components/common/progressBar'
import { DashboardLayout } from 'layout'
import { GetDashboardMenuItems } from 'components/Menu-Items/menu-items'
import DashboardLayoutCard from 'components/common/DashboardLayoutCard/dashboard-layout-cards'
import { LinearProgressWithLabel } from 'components/common/LinerProgress/linear-progress'
import "./generate-report.css"
import EditGenerateFile from './edit-file-generate/edit-file-generate'
import DocumentNavbar from 'layout/CaseLibraryDashboard'
interface GenerateReportProps {
  onClose: () => void,
  viewReport: boolean,
  caseUuid: string,
  handleReportEdit?: () => void
}
const GenerateReport: React.FC<GenerateReportProps> = ({ handleReportEdit, onClose, viewReport }) => {
  const { caseUuid } = useParams();
  const [generateScreen, setGenerateScreen] = useState(false)
  const [data, setData] = useState<any>();
  const [downloadUuid, setDownloadUuid] = useState("")
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [requestUuid, setRequestUuid] = useState("");
  const [progress, setProgress] = useState<number>()
  const [reporting, setReporting] = useState<any>()
  const [loading, setLoading] = useState(false);
  const [editTrue, setEditTrue] = useState(false)
  const [generateLoading, setGenerateLoading] = useState(false);
  const [editFileLoading, setEditFileLoading] = useState(false);
  const editing = (value: boolean) => {
    setEditTrue(value)
  }
  const navigate = useNavigate()
  const getData = async (caseUuid: string, step: number) => {
    if (step == 1) {
      try {
        setLoading(true)
        const response = await HttpService.CoreApiPostWithoutBody(`case-dashboard-map/report/get/${caseUuid}?group=${true}`)
        setData(response?.data?.body)
        setLoading(false)

      } catch (error: any) {
        toast.error(error?.response?.data?.message || 'Something went wrong')
        setLoading(false)

      }
    }
    if (step == 3) {
      const fetchTimelineData = async () => {
        try {
          setLoading(true);
          const res = await HttpService.CoreApiGet(`case-report/toc/${caseUuid}?group=${true}`);





          if (res?.data?.body?.status === 0) {
            // API hit every 15 seconds if status is 0
            setTimeout(fetchTimelineData, 15000);
          }
          else {
            setLoading(false);
            const report = JSON.parse(res?.data?.body?.response)


            setReporting(report?.toc)
            setRequestUuid(res?.data?.body?.requestUuid)


          }
        } catch (error: any) {
          toast.error(error?.response?.data?.message || 'Something went wrong');
          setLoading(false);
        }
      };

      fetchTimelineData();
    }

  }
  useEffect(() => {
    getData(caseUuid, step)
  }, [caseUuid, step]);
  const nextStep = async () => {
    try {
      setLoading(true)
      const response = await HttpService.CoreApiPost('case-report/toc/generate', {
        caseUuid
      })
      setStep(step + 1);
      setLoading(false)

    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Something went wrong')
      setLoading(false)
    }
  }
  const generateReport = async () => {
    setGenerateLoading(true); // Start the loader
    try {
      const response = await HttpService.CoreApiGet(`case-report/download/${requestUuid}`);

      if (response?.data?.body?.status === 0) {
        setProgress(response?.data?.body?.progress)
        // API hit every 15 seconds if status is 0
        setTimeout(generateReport, 15000);
      }
      else {
        const fileName = response?.data?.body?.fileName;
        if (fileName) {
          await navigate(`${process.env.REACT_APP_CORE_BASE_VIDEO_URL}/report/${fileName}`);
          setGenerateLoading(false);
          setDownloadUuid(fileName)
          setGenerateScreen(true)
        } else {
          console.error('File name is missing in the response');
          setGenerateLoading(false);

        }
      }

    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Something went wrong');
      setGenerateLoading(false);
    }
  };
  const downloadReport = async () => {
    try {
      if (downloadUuid) {
        await navigate(`${process.env.REACT_APP_CORE_BASE_VIDEO_URL}/report/${downloadUuid}`)
        setGenerateScreen(true)
      }
    } catch (error) {

    }
  }


  return (
    <div>
      <DocumentNavbar menuItems={GetDashboardMenuItems()}>
      <Box>
              
              {step === 1 && (
                <div>
                  <p className='text-center'>
                    Please verify the accuracy of the allegation table from the case intake process before proceeding with your investigation report. Ensure all related files are attached to the case file library. For instance, if a witness is listed, include their interview notes. If specific interview notes are unavailable, remove the party's name from the case file before generating reports.
                  </p>
                  <div className='p-5 flex flex-col items-center justify-center gap-5 mt-5'>
                    <UserInput userInput={data?.dashboardData?.allegationTable?.graphData?.graphData} />
                  </div>
                  <p className='text-center mt-5'>
                    To edit the allegations, go to <b>Edit</b> under <b>Actions</b> in the case file library.
                  </p>
                  <div className='flex flex-col justify-center items-center gap-3 mt-3'>
                    <button
                      onClick={nextStep}
                      className={`bg-[${colors?.button}] p-1 px-10 font-medium text-white rounded-full`}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>

                  <EditGenerateFile  generatingFalse={()=>setGenerateScreen(false)} backStepHandler={() => setStep(step - 1)} stepHandler={() => setStep(step + 1)} editTrue={editTrue} editing={editing} caseUuid={caseUuid} />

                </div>
              )}

              {step === 3 && (
                loading ? (
                  <div className='flex justify-center items-center h-[50vh]'>
                    <Box sx={{ padding: "15px" }}>
                      <Typography sx={{ fontSize: 16, color: 'black' }}>
                        Kolabrya is generating a table of contents for your workplace investigation report. This process may take several minutes. Please don't close this window—you can minimize the tab if needed.

                      </Typography>
                      <ProgressBar interval={3000} />
                    </Box>
                  </div>
                ) :

                  generateLoading ? (
                    <div className='flex justify-end items-center h-[50vh]'>
                      <Box sx={{ padding: "15px" }}>
                        <Typography sx={{ fontSize: 16, color: 'black' }}>
                          Kolabrya is generating your report. Please don't close this window, but you can minimize the tab and continue with your other work. Once the report is ready, you can download it as a Word document.
                        </Typography>
                        <div className='mt-5'>
                          <LinearProgressWithLabel value={progress || 0} />
                        </div>
                      </Box>
                    </div>
                  ) : (
                    <div>
                      <p className="text-center text-lg font-semibold text-gray-800">
                        {generateScreen ? "Your report has been successfully generated. Click below to download it." : "Please review and confirm the table of contents for the report."}
                        
                      </p>
                      <div className="flex justify-center text-sm font-medium mt-5">
                        <div className={`p-4 ms-5 w-[60%] scrollWrapper max-h-[45vh] overflow-y-auto border border-gray-200 rounded-lg shadow-sm`}>
                          <UserInput userInput={reporting} />
                        </div>
                      </div>

                      <div className="flex justify-between items-center mt-10">
                        <FaArrowLeft
                          onClick={() => setStep(step - 1)}
                          className={`cursor-pointer text-[${colors.secondary}]`}
                        />
                        <button
                          disabled={generateLoading}
                          onClick={generateScreen ? downloadReport : generateReport}
                          className={`bg-[${colors?.button}] p-1 px-10 font-medium text-white rounded-full`}
                        >
                          {generateScreen ? "Download" : "Generate"}
                        </button>
                        <div></div>
                      </div>
                    </div>
                  )
              )}
            </Box>
      </DocumentNavbar>
    
      {/* <DashboardLayout menuItems={GetDashboardMenuItems()}>
        <DashboardLayoutCard
          buttonContent={<p className='text-white'>Step {step} of 3</p>}
          height={85}
          title={`${step === 1
            ? 'Generate Report: Confirm Allegation & Parties'
            : step === 2 ? 'Generate Report: Confirm Files'
            : (step === 3 && !generateLoading && !generateScreen)
              ? 'Generate Report: Confirm The Table of Contents'
              : 'Generating Report'
            }`}
        >
          {loading && step === 1 ? (
            <div className='flex justify-center items-center h-full'>
              <Loader />
            </div>
          ) : (
            <Box>
              
              {step === 1 && (
                <div>
                  <p className='text-center'>
                    Please verify the accuracy of the allegation table from the case intake process before proceeding with your investigation report. Ensure all related files are attached to the case file library. For instance, if a witness is listed, include their interview notes. If specific interview notes are unavailable, remove the party's name from the case file before generating reports.
                  </p>
                  <div className='p-5 flex flex-col items-center justify-center gap-5 mt-5'>
                    <UserInput userInput={data?.dashboardData?.allegationTable?.graphData?.graphData} />
                  </div>
                  <p className='text-center mt-5'>
                    To edit the allegations, go to <b>Edit</b> under <b>Actions</b> in the case file library.
                  </p>
                  <div className='flex flex-col justify-center items-center gap-3 mt-3'>
                    <button
                      onClick={nextStep}
                      className={`bg-[${colors?.button}] p-1 px-10 font-medium text-white rounded-full`}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>

                  <EditGenerateFile  generatingFalse={()=>setGenerateScreen(false)} backStepHandler={() => setStep(step - 1)} stepHandler={() => setStep(step + 1)} editTrue={editTrue} editing={editing} caseUuid={caseUuid} />

                </div>
              )}

              {step === 3 && (
                loading ? (
                  <div className='flex justify-center items-center h-[50vh]'>
                    <Box sx={{ padding: "15px" }}>
                      <Typography sx={{ fontSize: 16, color: 'black' }}>
                        Kolabrya is generating a table of contents for your workplace investigation report. This process may take several minutes. Please don't close this window—you can minimize the tab if needed.

                      </Typography>
                      <ProgressBar interval={3000} />
                    </Box>
                  </div>
                ) :

                  generateLoading ? (
                    <div className='flex justify-end items-center h-[50vh]'>
                      <Box sx={{ padding: "15px" }}>
                        <Typography sx={{ fontSize: 16, color: 'black' }}>
                          Kolabrya is generating your report. Please don't close this window, but you can minimize the tab and continue with your other work. Once the report is ready, you can download it as a Word document.
                        </Typography>
                        <div className='mt-5'>
                          <LinearProgressWithLabel value={progress || 0} />
                        </div>
                      </Box>
                    </div>
                  ) : (
                    <div>
                      <p className="text-center text-lg font-semibold text-gray-800">
                        {generateScreen ? "Your report has been successfully generated. Click below to download it." : "Please review and confirm the table of contents for the report."}
                        
                      </p>
                      <div className="flex justify-center text-sm font-medium mt-5">
                        <div className={`p-4 ms-5 w-[60%] scrollWrapper max-h-[45vh] overflow-y-auto border border-gray-200 rounded-lg shadow-sm`}>
                          <UserInput userInput={reporting} />
                        </div>
                      </div>

                      <div className="flex justify-between items-center mt-10">
                        <FaArrowLeft
                          onClick={() => setStep(step - 1)}
                          className={`cursor-pointer text-[${colors.secondary}]`}
                        />
                        <button
                          disabled={generateLoading}
                          onClick={generateScreen ? downloadReport : generateReport}
                          className={`bg-[${colors?.button}] p-1 px-10 font-medium text-white rounded-full`}
                        >
                          {generateScreen ? "Download" : "Generate"}
                        </button>
                        <div></div>
                      </div>
                    </div>
                  )
              )}
            </Box>
          )}
        </DashboardLayoutCard>
      </DashboardLayout> */}
    </div>


  )
}

export default GenerateReport
