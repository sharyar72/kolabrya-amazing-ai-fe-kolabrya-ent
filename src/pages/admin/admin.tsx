import { Box, Button, CircularProgress, Input, Typography } from "@mui/material"
import Table from "components/common/table/table"
import { GetMenuItems } from "components/Menu-Items/menu-items"
import { DashboardLayout } from "layout"
import CaseDetails from "pages/mainPage/caseDetails"
import FeedbackPopup from "pages/mainPage/feedbackPopup"
import { useEffect, useState } from "react"
import { MdOutlineRemoveRedEye } from "react-icons/md"
import { useSelector } from "react-redux"
import { toast } from "react-toastify"
import { HttpService } from "services/httpservice"
import { fetchCases, fetchSingleCases, selectCases, selectError, selectLoading } from "store/slices/case-slice"
import { useAppDispatch } from "store/store-hooks"
import colors from "styles/color"
interface userDataProps {
    userUuid : string ;
    email : string ; 
}
const Admin = () => {
    const [password, setPassword] = useState(false);
    const [passwordText,setPasswordText] = useState('');
    const dispatch = useAppDispatch();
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
    const [userData,setUserData] = useState<userDataProps[]>([]);
    const [currentUuid,setCurrentUuid] = useState('');
    const [adminLoading,setAdminLoading] = useState(false);
    const [deleteLoading , setDeleteLoading] = useState(false);
    const [getDataLoading,setGetDataLoading] = useState(false);
    


    useEffect(() => {
        dispatch(fetchSingleCases(currentUuid));
    }, [dispatch , currentUuid]);
    
    const getData = async ()=>{
        try {
            setGetDataLoading(true)
            
            const response = await HttpService.CoreApiGet('admin/get-users')
            setGetDataLoading(false)
          
            setUserData(response?.data?.body)
            
            
        } catch (error : any) {
            setGetDataLoading(false)
            toast.error(error?.response?.data?.message || "Something went wrong")
        }
    }
    useEffect(()=>{
        getData()
    },[])
    useEffect(()=>{
        if(!currentUuid){
            if(userData?.length)
                setCurrentUuid(userData[0]?.userUuid)            
        }
    },[userData])
    const formattedData = casesData?.length && casesData?.map((item) => {
        const createdAtDate = new Date(item.createdAt);
        const month = String(createdAtDate.getMonth() + 1).padStart(2, '0');
        const day = String(createdAtDate.getDate()).padStart(2, '0');
        const year = createdAtDate.getFullYear();

        return {
            ...item,
            caseName: item.caseName,
            date: `${month}-${day}-${year}`,
            status: item.status,
        };
    });

    
    
    const deleteEmployee = async () => {
        try {
            setDeleteLoading(true)
            if(currentUuid){
                const response = await HttpService.CoreApiGet(`admin/delete-user/${currentUuid}`)
                setDeleteLoading(false)
                getData();
            }
        } catch (error : any) {
            setDeleteLoading(false)
            toast.error(error?.response?.data?.message || "Something went wrong")
        }
    }
    const handleViewCaseDetails = async (row: any) => {
        try {
            const response = await HttpService.CoreApiGet(`admin/get-users-response/${row?.caseUuid}`)
         

            setShowCaseDetails(!showCaseDetails)
            setselectedCaseDetails(response?.data?.body[0])
            // toast.success(response.data.body.message);

        }
        catch (err) {

        }
     

    }
   

    const columns = [
        {
            accessor: 'caseName',
            label: 'Case Name',
            header: 'Case Name',
            center: true,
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
                <div className="flex gap-1 items-center">
                    <select disabled className="border border-[#a9d3fc] px-5 p-2 rounded-md" defaultValue={row?.caseStatus?.find((e: any) => e.status)?.caseType}>
                        {row?.caseStatus?.map((e: any) => {
                            return (
                                <option key={e.caseType} value={e.caseType}>
                                    {e.caseType}
                                </option>
                            );
                        })}
                    </select>
                </div>
            )
        }
        ,
        // {
        //     accessor: 'status',
        //     label: 'Actions',
        //     center: true,
        //     cell: (row: any) => (
        //         <div className="flex gap-1 items-center">
        //             <div
        //                 onClick={() => handleViewCaseDetails(row)}
        //             ><MdOutlineRemoveRedEye size={22} style={{ color: "#13AA06", cursor: "pointer" }} /></div>

        //         </div>
        //     )
        // },
    ];
    const verifyAdmin = async () => {
      try {
        if(passwordText){
            setAdminLoading(true)
            const response = await HttpService.CoreApiPost('admin/verify' , {
                password : passwordText
            })
            setAdminLoading(false)
           
            if(response?.data?.body?.status === true){
                setPassword(true)
                setPasswordText('')
            }
            
        }
        else {
            toast.error("Enter Password")
        }
      } catch (error : any) {
        setAdminLoading(false)
    
        
          toast.error(error?.response?.data?.message || "Something went wrong")
      }
    }

    const getSingleUserDetail = async (id:string)=>{
        try {
            const response = await HttpService.CoreApiGet(`admin/get-users-cases/${id}`)
          
            
        } catch (error) {
            
        }
    }
    return (
        <DashboardLayout menuItems={GetMenuItems()} heading="Admin">
            <Box className="rounded-md">
                <Box className={`bg-[${colors.secondary}] p-4 rounded-t-xl`}>
                    <Typography sx={{
                        fontSize: "20px",
                        fontWeight: 600,
                        color: "#fff"
                    }}>
                        Admin
                    </Typography>
                </Box>

                <Box className="bg-[#fff] overflow-scroll h-[85vh]  p-5 rounded-b-xl">
                    {!password ? <Box className="flex justify-center items-center p-48 ">
                        <Box>
                            <Typography sx={{ fontWeight: 600 }}>
                                Enter your password to access the admin panel
                            </Typography>
                            <Input
                            type="password"
                                placeholder="Enter Password"
                                sx={{
                                    border: "1px solid #0090FF",
                                    mt: 2,
                                    width: "100%"

                                }}
                                onChange={(e : any)=>setPasswordText(e?.target?.value)}

                            />
                            <Button sx={{
                                backgroundColor: '#0090ff', color: 'white', textAlign: "center", width: '100%', mt: 2, ':hover': {
                                    backgroundColor: '#0090ff', color: 'white',
                                }
                            }}
                                disabled={adminLoading}
                                onClick={verifyAdmin}
                            >
                                Submit
                                {adminLoading ? <CircularProgress size={20}   sx={{color : "white" , ml : 1}}/> : null}
                            </Button>
                        </Box>
                    </Box> :
                        <Box>
                            <Box className='flex gap-2'>
                                <Box>
                                    <select disabled={getDataLoading} onChange={(e)=>{
                                        getSingleUserDetail(e?.target?.value)
                                        setCurrentUuid(e?.target?.value)
                                    }} className="border border-[#000] p-2 w-[200px] rounded-md" name="" id="">
                                       {!getDataLoading ? 
                                           userData?.length && userData?.map((e: userDataProps) => {
                                            return (
                                                <option value={e?.userUuid}>{e?.email}</option>
                                            )
                                        
                                        }) : 
                                        <option >Loading...</option>
                                    }
                                    </select>

                                </Box>
                                <button disabled={deleteLoading} onClick={deleteEmployee} className="bg-[#FF7E7E] p-1 px-5 text-white rounded-full">
                                    Delete Employee 
                                    {deleteLoading ?  <CircularProgress size={20}   sx={{color : "white" , ml : 1}}/> : null}
                                </button>
                            </Box>
                            <Box sx={{ mt: 3 }}>
                                {loading ? <div className='flex justify-center'><CircularProgress size={50} /></div> : error ? <p>{error}</p> :
                                    <Box>
                                        <Table data={formattedData || []} columns={columns} />
                                    </Box>}
                            </Box>

                        </Box>
                    }
                </Box>
                {/* {showCaseDetails ? <CaseDetails onClose={() => {
                    setselectedCaseDetails({})
                    setShowCaseDetails(false)
                }} rowDetail={selectedCaseDetails} /> : null} */}
            </Box>

        </DashboardLayout>
    )
}
export default Admin;