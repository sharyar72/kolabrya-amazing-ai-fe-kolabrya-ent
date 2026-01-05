// Home.tsx
import { useEffect, useState } from 'react';
import { Box, Button, Modal, CircularProgress, Typography, Tooltip, TextField, InputAdornment } from "@mui/material";
import Table from "components/common/table/table";
import { DashboardLayout } from "layout";

import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { MdOutlineDelete, MdOutlineRemoveRedEye } from "react-icons/md";
import FeedbackPopup from "./feedbackPopup";
import { useDispatch, useSelector } from 'react-redux';
import { fetchCases, selectCases, selectLoading, selectError, deleteCase, fetchHomeCases } from '../../store/slices/case-slice';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';
import DeleteCase from './deleteCase';
import EditCase from './editCase';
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
import { FiEdit } from 'react-icons/fi';
import SearchIcon from '@mui/icons-material/Search'; // Import Search Icon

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

const Home = () => {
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
  const [selectionMade, setSelectionMade] = useState(false);
  
  // --- START: Search State and Handlers ---
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };
  // --- END: Search State and Handlers ---


  useEffect(() => {
    dispatch(fetchHomeCases());
  }, [dispatch]);


  // --- START: Filtering Logic ---
  const filteredCases = casesData?.length
    ? casesData.filter((item: any) =>
        item.caseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.status.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];
    
  const formattedData = filteredCases.map((item: any) => ({
    ...item,
    caseName: item.caseName,
    date: `${new Date(item.createdAt).getDate()}/${new Date(item.createdAt).getMonth() + 1}/${new Date(item.createdAt).getFullYear()}`,
    status: item.status,
  }));
  // --- END: Filtering Logic ---


  const getFileData = async () => {
    try {
      const response = await HttpService.CoreApiGet('case-file-type/get');
      setFileData(response?.data?.body)
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Something went wrong")
    }
  }
  const handleEdit = (row: any) => {
    setEditCase(true);
    setEditDetail(row)
  }
  console.log({ casesData });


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
      
      cell: (row: any) => (
        <div className=''>
          <a
            aria-disabled={!row?.isDashboard}
            className={`text-blue-500 underline capitalize ${row?.isDashboard ? 'cursor-pointer' : 'cursor-not-allowed text-gray-500'}`}
            onClick={() => {
              if (row?.isDashboard) {

                navigate(`/userDashboard/${row.caseUuid}`);

                dispatch(set_case_uuid(row?.caseUuid));
              }
            }}
          >
            {row?.isDashboard ? (
              row?.caseName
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
      accessor: 'noOfFiles',
      label: 'No of Files',
      header: 'No of Files',
      // center : true,
      cell: (row: any) => (
        <div className=''>
         {row?.caseFiles?.length}
        </div>
      )
    },
    {
      accessor: 'date',
      label: 'Date Opened',
      header: 'Date Opened',
    },
    {
      accessor: 'caseStatus',
      label: 'Case Status',
      header: 'Case Status',
      cell: (row: any) => (
        <DynamicSelect
          key={row.caseUuid}
          row={row}
          updateStatus={updateStatus}
        />
      )
    },
    {
      accessor: 'status',
      label: 'Actions',
      header: 'Actions',
      center: true,
      cell: (row: any) => (
        <div className='flex items-center gap-3'>
          <div className={`inline-flex rounded-md shadow-sm justify-center gap-1 p-1 `} role="group">
            <FiEdit  onClick={() => handleEdit(row)}/>
          </div>
          {userType === "assistant-user" && row?.userType === 'Assistant Users' ? (
              <MdOutlineDelete size={20} className='text-red-500'  onClick={() => handleDelete(row.caseUuid)} />
          ) : (userType === "assistant" || userType === "admin" || userType === "user") ? (
              <MdOutlineDelete size={20} className='text-red-500' onClick={() => handleDelete(row.caseUuid)} />
          ) : null}

        </div>
      )
    },
  ];


  const handleViewCaseDetails = async (row: any) => {
    try {
      const response = await HttpService.CoreApiPost(`case/view-response`, {
        caseUuid: row?.caseUuid
      })


      setShowCaseDetails(!showCaseDetails)
      setselectedCaseDetails(response?.data?.body[0])
      // toast.success(response.data.body.message);

    }
    catch (err) {

    }


  }

  const handleReportEdit = () => {
    setEditCase(true);
    setViewReport(false);
  }
  // Add this function in Home.tsx
  const handleDelete = (id: string) => {
    setId(id);
    setDeletedCase(true)
  };
  const modalStyle = {
    position: 'absolute' as 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    backgroundColor: '#fff',
    // border: '2px solid #000',
    // boxShadow: 24,
    p: 4,
  };

  return (

    <DashboardLayout menuItems={GetMenuItems()} heading='Home'>
      {
        workPlaceInvestigationPopup ?
          <Box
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
          </Box> :
          <>
            <Box className="">
              <Box>
                <Box sx={{background : colors?.secondary , alignItems : "center", padding : "15px" , textAlign : "center" , color : "white" , borderRadius : "8px" , fontSize : "20px" , fontWeight : 600}}>
                  Case File Library
                </Box>

                <Box sx={{background : "white" , padding : "20px" , paddingY : "25px", borderRadius : "8px" , my : 3  }}>
                 <Box className="flex justify-between items-center mb-4">
                   <p className="font-semibold ">Upload case files and store them in the library for future use.</p>
                    <Button 
                          onClick={() => setWorkPlaceInvestigationPopup(true)} 
                          variant="contained" // Use contained variant for the blue button look
                          sx={{
                            color: "#fff",
                            bgcolor: "#0090FF",
                            '&:hover': {
                              bgcolor: "#007acc", // Darker shade on hover
                            },
                          }}
                        >
                            <AddOutlinedIcon /> Add Case
                        </Button>
                 </Box>
                  <Box className="">
                      {/* --- START: Search Input Field --- */}
                      <TextField
                          variant="outlined"
                          size="small"
                          placeholder="Search cases..."
                          value={searchTerm}
                          onChange={handleSearchChange}
                          sx={{ width: '100%',
                         
                          }}
                          InputProps={{
                              startAdornment: (
                                  <InputAdornment position="start">
                                      <SearchIcon />
                                  </InputAdornment>
                              ),
                          }}
                      />
                      {/* --- END: Search Input Field --- */}

                    
                  </Box>
                </Box>


                <Box>
                  {loading && !caseLoading ? <div className='flex justify-center'><CircularProgress size={50} /></div> : error ? <p>{error}</p> : <Table data={formattedData || []} columns={columns} />}

                </Box>

              </Box>
            </Box>
            {/* {showCase ? <FeedbackPopup getFileData={getFileData} fileData={fileData} onClose={() => setShowCase(false)} /> : null} */}
            {deletedCase ? <DeleteCase id={id} emptyId={() => setId('')} onClose={() => setDeletedCase(false)} /> : null}
            {editCase ? <EditCase fileData={fileData} getFileData={getFileData} onClose={() => {
              setEditDetail({})
              setEditCase(false)
            }} rowDetail={editDetail} /> : null}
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

export default Home;