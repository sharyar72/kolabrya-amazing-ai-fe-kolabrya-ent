// Home.tsx
import { useEffect, useState } from 'react';
import { Box, Button, Modal, CircularProgress, Typography, Tooltip, TextField, InputAdornment, Menu, MenuItem } from "@mui/material";
import Table from "components/common/table/table";
import { DashboardLayout } from "layout";

import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { MdOutlineDelete, MdOutlineRemoveRedEye } from "react-icons/md";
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
import routes from 'router/routes';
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
import { FaRegCalendarAlt, FaRegFileAlt, FaRegTrashAlt } from 'react-icons/fa';
import { FaRegClock } from 'react-icons/fa6';
import { LuSparkles, LuFileText } from 'react-icons/lu';
import { StandardHeader } from 'components/common';

interface DynamicSelectProps {
  row: any;
  updateStatus: (selectedCaseTypeUuid: string, caseUuid: string) => void;
}

const DynamicSelect: React.FC<DynamicSelectProps> = ({ row, updateStatus }) => {
  return (
    <div className="flex items-center">
      <div className='relative group'>
        <select
          onChange={(e) => updateStatus(e.target.value, row.caseUuid)}
          className={`block cursor-pointer w-40 border border-[#e0e0e0] px-3 py-[6px] pr-8 truncate text-xs font-semibold rounded-md bg-white text-gray-700 hover:border-[${colors.button}] focus:outline-none focus:ring-1 focus:ring-[${colors.button}] transition-all duration-200 appearance-none shadow-sm`}
          value={row?.caseStatus?.find((status: any) => status?.status)?.caseTypeUuid || ''}
        >
          {row?.caseStatus?.length && row?.caseStatus?.map((status: any) => (
            <option
              key={status?.caseTypeUuid}
              value={status?.caseTypeUuid}
              className="py-2 px-3 text-sm"
            >
              {status?.caseType}
            </option>
          ))}
        </select>
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none transition-transform duration-300 group-hover:scale-110">
          <IoMdArrowDropdown className={`text-[${colors.button}] text-lg`} />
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
  const [formProgress, setFormProgress] = useState(0);
  const { userType } = useAppSelector((state) => state.userReducer.value);
  // New state to track if the selection UI has been shown
  const [selectionMade, setSelectionMade] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openMenu = Boolean(anchorEl);

  const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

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
      item?.caseName?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    : [];

  const formattedData = filteredCases.map((item: any) => {
    const createdAtDate = new Date(item.createdAt);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - createdAtDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return {
      ...item,
      caseName: item.caseName,
      date: `${createdAtDate.getDate()}/${createdAtDate.getMonth() + 1}/${createdAtDate.getFullYear()}`,
      daysOpen: diffDays,
      status: item.status,
    };
  });
  // --- END: Filtering Logic ---


  const getFileData = async () => {
    try {
      const response = await HttpService.CoreApiGet('case-file-type/get');
      setFileData(response?.data?.body)
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Something went wrong")
    }
  }
  
  // Function to check if a case is being processed
  const isCaseProcessing = (row: any) => {
    // If isDashboard is false, the case is still being processed
    if (row?.isDashboard === false) {
      return true;
    }
    
    // If it's an AI case, check if it has incomplete required sections
    if (row?.isAi) {
      // Check if required sections have empty responses
      const requiredSections = row?.caseQuery?.filter((section: any) => section.required);
      if (requiredSections?.length > 0) {
        const hasIncompleteRequired = requiredSections.some((section: any) => 
          section.questions?.some((question: any) => 
            !question.response?.answer || question.response.answer.trim() === ""
          )
        );
        return hasIncompleteRequired;
      }
    }
    return false;
  };
  
  const handleEdit = (row: any) => {
    if (isCaseProcessing(row)) {
      toast.warning("Case is currently being processed. Please wait until processing is complete.");
      return;
    }
    navigate(`/edit-case/${row.caseUuid}`);
  };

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

      cell: (row: any) => {
        const isProcessing = isCaseProcessing(row);
        return (
          <div className=''>
            <a
              aria-disabled={!row?.isDashboard}
              className={`text-[${colors.secondary}]  capitalize ${row?.isDashboard ? 'cursor-pointer' : 'cursor-not-allowed text-gray-500'}`}
              onClick={() => {
                if (row?.isDashboard) {

                  navigate(`/userDashboard/${row.caseUuid}`);

                  dispatch(set_case_uuid(row?.caseUuid));
                }
              }}
            >
              {row?.isDashboard ? (
                <>
                  <div className="flex items-center gap-2">
                    <p className='font-bold  capitalize underline'>{row?.caseName}</p>
                    {isProcessing && (
                      <div className="flex items-center gap-1">
                        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
                        <span className="text-xs text-blue-600">Processing</span>
                      </div>
                    )}
                  </div>
                  <p className='text-gray-400 text-xs mt-[2px] '>Opened : {row?.date}</p>
                </>

              ) : (
                <Tooltip title="Kolabrya is generating your dashaboard. This may take several minutes">
                  <>
                    <p className='font-bold capitalize underline'>{row?.caseName}</p>
                    <p className='text-gray-400 text-xs mt-[2px] '>Opened : {row?.date}</p></>
                </Tooltip>
              )}
            </a>
          </div>
        )
      }
    },
    {
      accessor: 'noOfFiles',
      label: 'No of Files',
      header: 'No of Files',
      // center : true,
      cell: (row: any) => (
        <div className='flex gap-1 items-center'>
          <FaRegFileAlt />   {row?.caseFiles?.length}
        </div>
      )
    },
    {
      accessor: 'date',
      label: 'Date Opened',
      header: 'Date Opened',
      cell: (row: any) => (
        <div className='flex gap-1 items-center'>
          <FaRegCalendarAlt /> {row?.date}
        </div>
      )
    },
    {
      accessor: 'daysOpen',
      label: 'Days Open',
      header: 'Days Open',
      cell: (row: any) => (
        <div className='flex gap-1 items-center'>
          <FaRegClock />   {row?.daysOpen} {row?.daysOpen === 1 ? 'day' : 'days'}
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
      cell: (row: any) => {
        const isProcessing = isCaseProcessing(row);
        return (
          <div className='flex items-center gap-3'>
            <button onClick={() => {
              if (row?.isDashboard) {

                navigate(`/userDashboard/${row.caseUuid}`);

                dispatch(set_case_uuid(row?.caseUuid));
              }
            }} disabled={!row?.isDashboard} className={`p-1 px-3 text-sm rounded-md shadow-sm ${row?.isDashboard ? `cursor-pointer bg-[#0068b4] text-white` : 'bg-gray-300 cursor-not-allowed text-gray-500'}`}>
              Open
            </button>
            <div className={`inline-flex rounded-md shadow-sm justify-center gap-1 p-1 border border-gray-300 p-2 rounded-md shadow-sm ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`} role="group">
              <FiEdit 
                onClick={() => handleEdit(row)} 
                className={isProcessing ? 'text-gray-400 cursor-not-allowed' : 'cursor-pointer'} 
              />
            </div>
            <div className={`border border-gray-300 p-2 rounded-md shadow-sm ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}>
              {userType === "assistant-user" && row?.userType === 'Assistant Users' ? (
                <FaRegTrashAlt 
                  size={14} 
                  className={`text-red-600 ${isProcessing ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`} 
                  onClick={() => handleDelete(row.caseUuid, row)} 
                />
              ) : (userType === "assistant" || userType === "admin" || userType === "user") ? (
                <FaRegTrashAlt 
                  size={14} 
                  className={`text-red-600 ${isProcessing ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`} 
                  onClick={() => handleDelete(row.caseUuid, row)} 
                />
              ) : null}
            </div>
            {isProcessing && (
              <div className="flex items-center gap-1 text-xs text-blue-600">
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
                Processing...
              </div>
            )}
          </div>
        )
      }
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
  const handleDelete = (id: string, row?: any) => {
    if (row && isCaseProcessing(row)) {
      toast.warning("Case is currently being processed. Please wait until processing is complete.");
      return;
    }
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
  console.log({ formattedData });

  return (

    <DashboardLayout menuItems={GetMenuItems()} heading='Home'>
      <Box className="">
        <Box className="">
          <Box>
            <StandardHeader title="Case File Library" />

            <Box >
              <Box className=" border border-gray-300 p-7 rounded-md shadow-sm " sx={{ background: "white", borderRadius: "8px", my: 3 }}>
                <Box className="flex justify-between items-center mb-4">
                  <p className="font-semibold ">Upload case files and store them in the library for future use.</p>
                  <Box className="flex items-center gap-2">
                    <Button
                      onClick={handleMenuClick}
                      variant="contained"
                      sx={{
                        color: "#fff",
                        bgcolor: colors?.button,
                        '&:hover': {
                          bgcolor: colors?.button,
                        },
                        gap: 1,
                        textTransform: 'none',
                        fontWeight: 600,
                        borderRadius: '10px',
                        px: 3,
                        py: 1,
                        boxShadow: '0 4px 6px -1px rgba(0, 144, 255, 0.2)'
                      }}
                      endIcon={<IoMdArrowDropdown />}
                    >
                      Add Case
                    </Button>
                    <Menu
                      anchorEl={anchorEl}
                      open={openMenu}
                      onClose={handleMenuClose}
                      elevation={0}
                      anchorOrigin={{
                        vertical: 'bottom',
                        horizontal: 'right',
                      }}
                      transformOrigin={{
                        vertical: 'top',
                        horizontal: 'right',
                      }}
                      PaperProps={{
                        sx: {
                          mt: 1,
                          borderRadius: '12px',
                          border: '1px solid #E5E7EB',
                          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                          minWidth: '220px',
                          overflow: 'visible',
                          '&:before': {
                            content: '""',
                            display: 'block',
                            position: 'absolute',
                            top: 0,
                            right: 14,
                            width: 10,
                            height: 10,
                            bgcolor: 'background.paper',
                            transform: 'translateY(-50%) rotate(45deg)',
                            zIndex: 0,
                          },
                        }
                      }}
                    >
                      <MenuItem
                        onClick={() => { navigate(routes.aiCaseCreation); handleMenuClose(); }}
                        sx={{
                          gap: 1.5,
                          py: 1.5,
                          px: 2,
                          fontSize: '14px',
                          fontWeight: 500,
                          color: '#374151',
                          '&:hover': { bgcolor: '#F3F4F6' }
                        }}
                      >
                        <LuSparkles style={{ color: colors?.button, fontSize: '18px' }} /> AI Powered Case Creation
                      </MenuItem>
                      <MenuItem
                        onClick={() => { navigate(routes.manualCaseCreation); handleMenuClose(); }}
                        sx={{
                          gap: 1.5,
                          py: 1.5,
                          px: 2,
                          fontSize: '14px',
                          fontWeight: 500,
                          color: '#374151',
                          borderTop: '1px solid #f3f4f6',
                          '&:hover': { bgcolor: '#F3F4F6' }
                        }}
                      >
                        <LuFileText style={{ color: '#6366f1', fontSize: '18px' }} /> Manual Case Creation
                      </MenuItem>
                    </Menu>
                  </Box>
                </Box>
                <Box className="">
                  {/* --- START: Search Input Field --- */}
                  <TextField
                    variant="outlined"
                    size="small"
                    placeholder="Search cases..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    sx={{
                      width: '100%',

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
        </Box>
        {/* {showCase ? <FeedbackPopup getFileData={getFileData} fileData={fileData} onClose={() => setShowCase(false)} /> : null} */}
        {deletedCase ? <DeleteCase id={id} emptyId={() => setId('')} onClose={() => setDeletedCase(false)} /> : null}
        {/* {editCase ? <EditCase fileData={fileData} getFileData={getFileData} onClose={() => {
          setEditDetail({})
          setEditCase(false)
        }} rowDetail={editDetail} /> : null} */}
        {/* {showCaseDetails ? <CaseDetails onClose={() => {
        setselectedCaseDetails({})
        setShowCaseDetails(false)
      }} rowDetail={selectedCaseDetails} /> : null} */}
        {viewReport ? <GenerateReport handleReportEdit={handleReportEdit} caseUuid={caseUuid} viewReport={viewReport} onClose={() => setViewReport(false)} /> : null}
      </Box>
    </DashboardLayout>
  );
}

export default Home;