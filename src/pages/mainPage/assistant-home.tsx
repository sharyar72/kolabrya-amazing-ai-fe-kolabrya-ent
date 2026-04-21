// Home.tsx
import { useEffect, useState } from 'react';
import { Box, Button, Modal, CircularProgress, Typography, Tooltip } from "@mui/material";
import Table from "components/common/table/table";
import { DashboardLayout } from "layout";

import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { MdOutlineRemoveRedEye } from "react-icons/md";
import FeedbackPopup from "./feedbackPopup";
import { useDispatch, useSelector } from 'react-redux';
import { fetchCases, selectCases, selectLoading, selectError, deleteCase, fetchHomeCases } from '../../store/slices/case-slice';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';
import DeleteCase from './deleteCase';
import CaseDetails from './caseDetails';
import { HttpService } from 'services/httpservice';
import AgentAi from 'components/common/AgentAi/agentAiComponent';
import { toast } from 'react-toastify';
import colors from 'styles/color';
import DashboardLayoutCard from 'components/common/DashboardLayoutCard/dashboard-layout-cards';
import { useNavigate } from '@reach/router';
import { encodeUuid } from 'utils/functions';
import { FileDataDetail } from 'utils/interfaces';
import GenerateReport from './generate-report';
import { IoMdArrowDropdown } from 'react-icons/io';
import WorkPlaceInvestigationContainer from 'components/WorkPlaceInvestigationContainer';
import { GetMenuItems } from 'components/Menu-Items/menu-items';
import { set_case_uuid } from 'store/slices/user-slice';
import AddCaseContainer from 'components/AddCaseContainer';
import { formatDateForUI } from 'utils/common';
interface DynamicSelectProps {
  row: any;
  updateStatus: (selectedCaseTypeUuid: string, caseUuid: string) => void;
}

const DynamicSelect: React.FC<DynamicSelectProps> = ({ row, updateStatus }) => {


  return (
    <div className=" flex gap-1 items-center">
      <div className='relative'>
        <select
          onChange={(e) => updateStatus(e.target.value, row.caseUuid)}
          style={{
            fontSize: "10px",
          }}
          className={`block cursor-pointer w-48 border border-[${colors.button}] px-2 py-[5px] pr-10 truncate !text-sm rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[${colors.button}] hover:border-[${colors.button}] transition-all duration-300 transform hover:scale-105 appearance-none`}
          value={row?.caseStatus?.find((status: any) => status?.status)?.caseTypeUuid || ''}
        >
          {row?.caseStatus?.length && row?.caseStatus?.map((status: any) => (
            <option
              key={status?.caseTypeUuid}
              value={status?.caseTypeUuid}
              className="text-sm text-gray-700"
            >
              {status?.caseType}
            </option>
          ))}
        </select>
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-poi">
          <IoMdArrowDropdown className={`text-[${colors.button}]`} />
        </div>
      </div>
    </div>
  );
};

const AssistantHome = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate()
  const [fileData, setFileData] = useState<FileDataDetail[]>([]);
  const casesData = useSelector(selectCases);
  const loading = useSelector(selectLoading);
  const error = useSelector(selectError);
  const [showCase, setShowCase] = useState(false);
  const [id, setId] = useState("");
  const [deletedCase, setDeletedCase] = useState(false)
  const [editCase, setEditCase] = useState(false);
  const [editDetail, setEditDetail] = useState({})
  const [showCaseDetails, setShowCaseDetails] = useState(false);
  const [selectedCaseDetails, setselectedCaseDetails] = useState({});
  const [caseLoading, setLoading] = useState(false);
  const [viewReport, setViewReport] = useState(false);
  const [caseUuid, setCaseUuid] = useState('');
  const [workPlaceInvestigationPopup, setWorkPlaceInvestigationPopup] = useState(false);
  const [formProgress, setFormProgress] = useState(0);
  const { userType } = useAppSelector((state) => state.userReducer.value);
  // New state to track if the selection UI has been shown
  const [assignees, setAssignees] = useState(['']);
  const [selectionMade, setSelectionMade] = useState(false);

  useEffect(() => {
    dispatch(fetchHomeCases());
  }, [dispatch]);


  const formattedData = casesData?.length && casesData?.map((item) => {
    const createdAtDate = new Date(item.createdAt);
    const month = String(createdAtDate.getMonth() + 1).padStart(2, '0');
    const day = String(createdAtDate.getDate()).padStart(2, '0');
    const year = createdAtDate.getFullYear();

    return {
      ...item,
      caseName: item.caseName,
      date: formatDateForUI(new Date(item.createdAt)),
      closeDate: item.closeDate ? formatDateForUI(new Date(item.closeDate)) : null,
      status: item.status,
    };
  });

  const getFileData = async () => {
    try {
      const response = await HttpService.CoreApiGet('case-file-type/get');
      console.log({ response });

      setFileData(response?.data?.body)
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Something went wrong")
    }
  }
  const handleEdit = (row: any) => {
    navigate(`/edit-case/${row.caseUuid}`);
  }

  useEffect(() => {
    const checkCases = () => {

      const hasFalseDashboard = casesData?.length && casesData?.some((caseItem: any) => caseItem?.isDashboard === false);
      if (hasFalseDashboard) {
        setLoading(true);
        dispatch(fetchHomeCases())


        setTimeout(() => {
          setLoading(false);
        }, 3000);
      }
    };

    const intervalId = setInterval(() => {
      checkCases();
    }, 15000);


    return () => clearInterval(intervalId);
  }, [casesData, dispatch]);
  const updateStatus = async (caseTypeUuid: string, caseUuid: string) => {


    try {
      const response = await HttpService.CoreApiPost(`case-type/update`, {
        caseUuid,
        caseTypeUuid
      })

      toast.success(response?.data?.message)
      dispatch(fetchHomeCases());


    } catch (error: any) {
      toast.error(error?.data?.message)


    }
  }



  const columns = [
    {
      accessor: 'caseName',
      label: 'Case Name',
      header: 'Case Name',
      center: true,
      cell: (row: any) => (
        <div className=''>
          <a
            aria-disabled={!row?.caseData[0]?.isDashboard}
            className={`  capitalize text-blue-500`}

          >
            {row?.caseData[0] ? (
              <>
                <p className='font-bold underline'>{row?.caseData[0]?.caseName}</p>
                <p className='text-gray-400 text-xs mt-[2px] '>Opened : {formatDateForUI(new Date(row?.caseData[0]?.createdAt))}</p>
                {row?.caseData[0]?.closeDate && <p className='text-gray-400 text-xs mt-[2px] '>Closed : {formatDateForUI(new Date(row?.caseData[0]?.closeDate))}</p>}
              </>
            ) : (
              <Tooltip title="Kolabrya is generating your dashaboard. This may take several minutes">
                <p>{row?.caseName}</p>
              </Tooltip>
            )}
          </a>
        </div>
      )
    },
    {
      accessor: 'date',
      label: 'Date Opened',
      header: 'Date Opened',
      cell: (row: any) => (
        <div>
          {row?.caseData[0]?.createdAt}
        </div>
      )
    },
    {
      accessor: 'caseStatus',
      label: 'Case Status',
      header: 'Case Status',
      cell: (row: any) => (
        <DynamicSelect
          key={row.caseUuid}
          row={row?.caseData[0]}
          updateStatus={updateStatus}
        />
      ),
    },
    {
      accessor: 'status',
      label: 'Actions',
      header: 'Actions',
      center: true,
      cell: (row: any) => (
        <div className='flex items-center gap-3'>
          <div className={`inline-flex rounded-md shadow-sm justify-center gap-1 p-1 bg-[${colors.button}]`} role="group">
            <button
              onClick={() => handleEdit(row)}
              type="button"
              className={`px-2 py-1 text-xs font-medium ${editCase ? `bg-white text-[${colors.button}] rounded-md` : `text-white bg-[${colors.button}] rounded-r-md`} focus:z-10 focus:ring-1 hover:bg-white hover:text-blue-600 hover:rounded-md`}
            >
              Edit
            </button>
          </div>
          {userType === 'assistant-user' ? null : <button
            onClick={() => handleDelete(row.caseUuid)}
            type="button"
            className={`px-2 py-[7px] text-xs font-medium text-white bg-red-500 rounded-md focus:z-10 focus:ring-1 "`}
          >
            Delete
          </button>}
        </div>
      )
    },
  ];



  const handleReportEdit = () => {
    setEditCase(true);
    setViewReport(false);
  }
  // Add this function in Home.tsx
  const handleDelete = (id: string) => {
    setId(id);
    setDeletedCase(true)
  };




  return (

    <DashboardLayout menuItems={GetMenuItems()} heading='Home'>
      {
        workPlaceInvestigationPopup ?
          <DashboardLayoutCard
            height={85}
            title={showCase ? 'Add Case' : 'Select Case Type'}
            backArrow={true}
            backArrowClick={() => {
              setWorkPlaceInvestigationPopup(false)
              setShowCase(false)
            }}
          // progressValue={showCase ? formProgress : undefined}
          >
            {!showCase ? (
              <WorkPlaceInvestigationContainer
                onClose={() => setWorkPlaceInvestigationPopup(false)}
                addCase={() => setShowCase(true)}
              />
            ) : (
              <AddCaseContainer
                onClose={() => {
                  setWorkPlaceInvestigationPopup(false);
                  setSelectionMade(false);
                  setFormProgress(0);
                }}
                fileData={fileData}
                getFileData={getFileData}
                updateProgress={(progress) => setFormProgress(progress)}
              />
            )}
          </DashboardLayoutCard> :
          <>
            <Box className="">
              <DashboardLayoutCard height={85} title='Case File Library'>


                {

                  (userType === 'assistant-user' ? null :
                    <>
                      <p className="font-semibold">Upload case files and store them in the library for future use.</p>
                      <Button onClick={() => setWorkPlaceInvestigationPopup(true)} sx={{
                        color: "#fff",
                        bgcolor: "#0090FF",
                        mt: 2,
                        mb: 2,
                        '&:hover': {
                          color: "#fff",
                          bgcolor: "#0090FF",
                          mt: 2,
                          mb: 2,
                        },
                      }}><AddOutlinedIcon /> Add Case</Button>
                    </>
                  )
                }
                <Box>
                  {loading && !caseLoading ? <div className='flex justify-center'><CircularProgress size={50} /></div> : error ? <p>{error}</p> : <Table data={formattedData || []} columns={columns} />}

                </Box>

              </DashboardLayoutCard>
            </Box>
            {/* {showCase ? <FeedbackPopup getFileData={getFileData} fileData={fileData} onClose={() => setShowCase(false)} /> : null} */}
            {deletedCase ? <DeleteCase id={id} emptyId={() => setId('')} onClose={() => setDeletedCase(false)} /> : null}
            {/* {editCase ? <EditAssistantCase fileData={fileData} getFileData={getFileData} onClose={() => {
              setEditDetail({})
              setEditCase(false)
            }} rowDetail={editDetail} /> : null} */}
            {/* {showCaseDetails ? <CaseDetails onClose={() => {
        setselectedCaseDetails({})
        setShowCaseDetails(false)
      }} rowDetail={selectedCaseDetails} /> : null} */}
            {viewReport ? <GenerateReport handleReportEdit={handleReportEdit} caseUuid={caseUuid} viewReport={viewReport} onClose={() => setViewReport(false)} /> : null}
            {/* <AgentAi/> */}
            {/* {workPlaceInvestigationPopup ? <WorkPlaceInvestigationPopup addCase={() => setShowCase(true)} onclose={() => setWorkPlaceInvestigationPopup(false)} /> : null} */}
          </>
      }


    </DashboardLayout>

  );
}

export default AssistantHome;
