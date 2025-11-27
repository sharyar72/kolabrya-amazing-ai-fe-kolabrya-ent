import { Box, Button, CircularProgress, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import DashboardLayoutCard from 'components/common/DashboardLayoutCard/dashboard-layout-cards';
import { GetMenuItems } from 'components/Menu-Items/menu-items';
import { DashboardLayout } from 'layout';
import React, { useEffect, useState, useMemo } from 'react';
import InsuranceForm from './component/insurance-form';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { HttpService } from 'services/httpservice';
import { toast } from 'react-toastify';
import colors from 'styles/color';
import Table from 'components/common/table/table';
import DeleteConfirmationModal from 'components/common/DeleteConfirmationModal';
import CommonModal from 'components/common/Modal/common-modal';
import { useNavigate } from '@reach/router';
import routes from 'router/routes';
import Insurance from 'pages/mainPage/insurance-second-step';
import InsuranceABMatter from './component/insurance-ab-matter-form';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';
import { setTranscript } from 'store/slices/file-slice';
import { set_case_name, set_case_uuid } from 'store/slices/user-slice';
import InsuranceLTDForm from './component/insurance-ltd-matter-form';

// Helper function to make the case type labels look nice
const formatCaseTypeLabel = (key: string) => {
  if (key === 'tortMatter') return 'Tort Cases';
  if (key === 'abMatter') return 'AB Cases';
  // Add more cases if needed, or create a more generic formatter
  return key.charAt(0).toUpperCase() + key.slice(1);
};

const InsuranceMain = () => {
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deletePopup, setDeletePopup] = useState(false);
  const [deleteId, setDeleteId] = useState("");
  const navigate = useNavigate();
  const [requestUuid, setRequestUuid] = useState('');
  const [step, setStep] = useState('home');
  const [singleCaseData, setSingleCaseData] = useState({});
  const [cases, setCases] = useState<any[]>([]);
  const dispatch = useAppDispatch();
  const { subscriptionType } = useAppSelector((state) => state.userReducer.value);
  const [caseTypeFilter, setCaseTypeFilter] = useState('all');

  const onDelete = async () => {
    try {
      setDeleteLoading(true);
      const response = await HttpService.CoreApiGet(`inc-case/delete-case/${deleteId}`);
      toast.success(response?.data?.body?.message || "Case Deleted Successfully");
      setDeleteLoading(false);
      setDeleteId("");
      setDeletePopup(false);
      getCaseData();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'An error occurred.');
      setDeleteLoading(false);
    }
  };

  const getCaseData = async () => {
    try {
      setLoading(true);
      const response = await HttpService.CoreApiGet('inc-case/get');
      const data = response?.data?.body || [];
      setCases(data);
      setDeleteId("");
      setSingleCaseData({});
      setLoading(false);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Something went wrong");
      setLoading(false);
    }
  };

  useEffect(() => {
    getCaseData();
    dispatch(setTranscript([]));
  }, []);

  const handleDelete = (id: string) => {
    setDeleteId(id);
    setDeletePopup(true);
  };

  const getSingleCase = async (id: string, caseType: string) => {
    try {
      const response = await HttpService.CoreApiGet(`inc-case/get-case/${id}`);
      setStep(caseType);
      setSingleCaseData(response?.data?.body[0]);
    } catch (error) {
      toast.error("Failed to fetch case details");
    }
  };

  const columns = [
    {
      accessor: 'caseName',
      label: 'Case Name',
      header: 'Case Name',
      center: true,
      cell: (row: any) => (
        <div>
          <a
            className='cursor-pointer text-blue-600 underline'
            onClick={() => {
              if (subscriptionType === 3) {
                navigate(routes.insuranceSummary.replace(":requestUuid", row?.caseUuid));
              }
              else {
                navigate(`/${routes.insuranceSummary.replace(":requestUuid", row?.caseUuid)}`)

              }

              dispatch(set_case_uuid(row?.caseUuid));
              dispatch(set_case_name(row?.caseName));
            }}
          >
            {row?.caseName}
          </a>
        </div>
      )
    },
    {
      accessor: 'plaintiff',
      label: 'Plaintiff/Applicant',
      header: 'Plaintiff/Applicant',
      cell: (row: any) => <p>{row?.plaintiffFirstName || row?.applicantiffFirstName} {row?.plaintiffLastName || row?.applicantiffLastName}</p>
    },
    {
      accessor: 'caseType',
      label: 'Case Type',
      header: 'Case Type',
    },
    {
      accessor: 'dateOfLoss',
      label: 'Date of Loss',
      header: 'Date of Loss',
      cell: (row: any) => <p>{row?.dateOfLoss || row?.dateOfLossAB} </p>
    },
    {
      accessor: 'status',
      label: 'Actions',
      header: 'Actions',
      center: true,
      cell: (row: any) => (
        <div className='flex items-center gap-3'>
          <div
            className={`inline-flex rounded-md shadow-sm justify-center gap-1 p-1 bg-[${colors.button}]`}
            role="group"
          >
            <button
              onClick={() => getSingleCase(row?.caseUuid, row?.caseKey)}
              type="button"
              className={`px-2 py-1 text-xs font-medium text-white bg-[${colors.button}] rounded-r-md hover:bg-white hover:text-blue-600 hover:rounded-md`}
            >
              Edit
            </button>
          </div>
          <button
            onClick={() => handleDelete(row.caseUuid)}
            type="button"
            className={`px-2 py-[7px] text-xs font-medium text-white bg-red-500 rounded-md focus:z-10 focus:ring-1`}
          >
            Delete
          </button>
        </div>
      )
    },
  ];

  useEffect(() => {
    if (step === 'home') {
      setRequestUuid('');
    }
  }, [step]);

  // **CHANGE 1: Dynamically get unique case types from the data**
  const uniqueCaseTypes = useMemo(() => {
    if (!cases) return [];
    // Use a Set to get only the unique values of 'caseKey'
    const types = cases?.length ? new Set(cases.map(c => c.caseKey).filter(Boolean)) : [];
    return Array.from(types); // Convert the Set back to an array
  }, [cases]);

  const filteredCases = useMemo(() => {
    if (caseTypeFilter === 'all') {
      return cases;
    }
    return cases.filter(c => c.caseKey === caseTypeFilter);
  }, [cases, caseTypeFilter]);

  return (
    <DashboardLayout menuItems={GetMenuItems()} heading='Home'>
      <DashboardLayoutCard title={`Case Library`}>
        <Box>
          {step === 'home' && (
            <Box>
              <p className="font-semibold">Upload case files and store them in the library for future use.</p>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mt: 2, mb: 2 }}>
                <Button
                  onClick={() => setStep('selectCaseType')}
                  sx={{
                    color: "#fff",
                    bgcolor: "#0090FF",

                    '&:hover': { color: "#fff", bgcolor: "#0090FF" },
                  }}
                >
                  <AddOutlinedIcon /> Add Case
                </Button>

                {/* **CHANGE 2: Update dropdown to use the dynamic list** */}
                {uniqueCaseTypes?.length ? <FormControl size="small" sx={{ m: 1, minWidth: 200 }}>

                  <Select
                    value={caseTypeFilter}
                    onChange={(e) => setCaseTypeFilter(e.target.value)}
                    sx={{
                      borderRadius: "6px",
                      fontSize: "0.875rem",
                      outline: "none",
                      border: "none"
                    }}
                  >
                    <MenuItem value="all">All Cases</MenuItem>
                    {/* Map over the uniqueCaseTypes array to create the options */}
                    {uniqueCaseTypes?.length ? uniqueCaseTypes.map((type: any) => (
                      <MenuItem key={type} value={type}>
                        {formatCaseTypeLabel(type)}
                      </MenuItem>
                    )) : null}
                  </Select>
                </FormControl> : null}
              </Box>

              {loading ? (
                <div className='flex justify-center'><CircularProgress size={50} /></div>
              ) : (
                filteredCases?.length ?
                  <div className='w-full'>
                    <Table columns={columns} data={filteredCases} />
                  </div>
                  : <p className='text-center mt-4'>No cases found.</p>
              )}

              {deletePopup && (
                <CommonModal
                  heading="Delete Case"
                  onClose={() => {
                    setDeleteId("");
                    setDeletePopup(false);
                  }}
                >
                  <DeleteConfirmationModal
                    onClose={() => {
                      setDeleteId("");
                      setDeletePopup(false);
                    }}
                    text=""
                    titleText='Are you sure you want to delete this case?'
                    loading={deleteLoading}
                    confirmFunction={onDelete}
                  />
                </CommonModal>
              )}
            </Box>
          )}

          {step === 'selectCaseType' && (
            <Insurance
              onSelect={(e: string, id?: string) => {
                setRequestUuid(id ? id : "");
                setStep(e);
              }}
            />
          )}

          {step === 'tortMatter' && (
            <InsuranceForm
              requestUuid={requestUuid}
              emptyData={() => setSingleCaseData({})}
              getCaseData={getCaseData}
              singleCaseData={singleCaseData}
              onClose={() => {
                setStep('home');
                setSingleCaseData({});
              }}
            />
          )}
          {
            step === "ltd" && (
              <InsuranceLTDForm
                requestUuid={requestUuid}
                emptyData={() => setSingleCaseData({})}
                getCaseData={getCaseData}
                singleCaseData={singleCaseData}
                onClose={() => {
                  setStep('home');
                  setSingleCaseData({});
                }}
              />
            )
          }

          {(step === 'abMatter' || step === 'healthCare') && (
            <InsuranceABMatter
              requestUuid={requestUuid}
              emptyData={() => setSingleCaseData({})}
              getCaseData={getCaseData}
              step={step}
              singleCaseData={singleCaseData}
              onClose={() => {
                setStep('home');
                setSingleCaseData({});
              }}
            />
          )}
        </Box>
      </DashboardLayoutCard>
    </DashboardLayout>
  );
};

export default InsuranceMain;