import { CloseOutlined } from '@mui/icons-material';
import { Button, CircularProgress } from '@mui/material';
import { useNavigate } from '@reach/router';
import Loader from 'components/common/Loader/loader';
import Table from 'components/common/table/table';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { HttpService } from 'services/httpservice';
import colors from 'styles/color';

interface MySummaryProps {
  requestUuid: string;
}

const MySummary: React.FC<MySummaryProps> = ({ requestUuid }) => {
  const [files, setFiles] = useState<any>([]);
  const navigate = useNavigate();
  const [loader, setLoader] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [deleteCase, setDeletedCase] = useState(false);
  const [deleteId,setDeleteId] = useState('');
  const [deleteLoading,setDeleteLoading] = useState(false)  
   const handleDelete = (id: string) => {
    setDeleteId(id);
    setDeletedCase(true);
  };

  const getData = async (showLoader = true) => {
    try {
      if (showLoader) setLoader(true);

      const { data } = await HttpService.CoreApiGet(
        `inc-case/get-case-file/${requestUuid}`
      );
      setFiles(data?.body);

      if (showLoader) setLoader(false);
    } catch (error) {
      if (showLoader) setLoader(false);
      console.error('Error fetching files:', error);
    }
  };
  const abColumns = [
    {
      accessor: 'summaryName',
      label: 'Summary Name',
      header: 'Summary Name',
      center: true,
      cell: (row: any) => (
        <div>
          <p
          

          >
            {row?.summaryName || "Untitled"}
          </p>
        </div>
      )
    },
    {
      accessor: 'createdAt',
      label: 'Created At ',
      header: 'Created At ',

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
              onClick={() => handleDownload(row?.filename)}
              type="button"
              className={`px-2 py-1 text-xs font-medium text-white bg-[${colors.button}] rounded-r-md hover:bg-white hover:text-blue-600 hover:rounded-md`}
            >
              Download
            </button>
          </div>
          <button
            onClick={() => handleDelete(row.requestUuid)}
            type="button"
            className="px-2 py-[7px] text-xs font-medium text-white bg-red-500 rounded-md"
          >
            Delete
          </button>
        </div>
      )
    },
  ];

  const handleDownload = (filename: string) => {
    if (filename) {
      const fileUrl = `${filename}`;
      navigate(fileUrl);
    }
  };

  useEffect(() => {
    // First time load with loader
    getData(true);
    setIsFirstLoad(false);
  }, []);

  useEffect(() => {
    const checkCase = () => {
      if (files?.status === 0) {
        // Show "in progress" instead of loader
        setLoading(true);
        getData(false); // No loader for 15s refresh
        setTimeout(() => {
          setLoading(false);
        }, 3000);
      }
    };

    const intervalId = setInterval(() => {
      checkCase();
    }, 30000);

    return () => clearInterval(intervalId);
  }, [files]);
  const onDelete = async () => {
    try {
      setDeleteLoading(true);
      const response = await HttpService.CoreApiGet(`inc-case/delete-report/${deleteId}`)
      toast.success(response?.data?.body?.message || "Form Submitted Successfully");
      setDeleteLoading(false)
      setDeleteId("")
      setDeletedCase(false)
      getData(false)
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'An error occurred while submitting the form.');
      setDeleteLoading(false)
    }
  }

  return (
    <div>

      {(files?.status === 0) && <p className='p-2'>Some Summaries are in Progress</p>}
      {(files?.status === 2) && <p className='p-2'>{files?.message}</p>}

      {loader && !loading ? (
        <Loader />
      ) : (
        <div className='w-full'>

          {files?.filename?.length ? (
            <Table columns={abColumns} data={files?.filename || []} />
            // files?.filename?.map((filename: any, index: number) => (
            //   <tr key={index}>
            //     <td style={{ padding: '8px' }}>{filename?.createdAt}</td>
            //     <td style={{ padding: '8px' }}>
            //       <button
            //         className={`bg-[${colors?.button}] px-2 text-sm py-2 rounded-md text-white`}
            //         onClick={() => handleDownload(filename?.filename)}
            //       >
            //         Download
            //       </button>
            //     </td>
            //   </tr>
            // ))
          ) : (
            <tr>
              <td colSpan={2} style={{ padding: '8px', textAlign: 'center' }}>
                No files found.
              </td>
            </tr>
          )}
        </div>
      )}
      {deleteCase ? 
       <div className="relative z-10" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
            <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                    <div className="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">
                        <div className="border-b p-3 items-center flex justify-between gap-2">
                            <div className='flex gap-1 items-center'>

                                <p className="text-[20px] font-bold">Delete Summary  </p>
                            </div>
                            <CloseOutlined className='text-[#000] cursor-pointer' onClick={()=>setDeletedCase(false)} />
                        </div>
                        <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                            Are you sure you want to delete it ?
                        </div>

                        <div>

                            <div className='flex  gap-2 justify-center'>
                                <Button
                                    disabled={deleteLoading}
                                    onClick={onDelete}
                                    sx={{ color: "#fff", bgcolor: "red", mt: 2, mb: 2, px: 5 }}
                                >
                                    Yes
                                    {deleteLoading ? <CircularProgress size={18} sx={{
                                        fontSize :"16px",
                                        marginLeft : 2,
                                        color : "#fff",
                                    }}/> : "" }
                                </Button>
                                <Button
                                    disabled={deleteLoading}
                                    onClick={()=>setDeletedCase(false)}
                                    sx={{ color: "#000", bgcolor: "#ffffff", border: 1, mt: 2, mb: 2, px: 5 }}
                                >
                                    No
                                </Button>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div> 
        : null}

    </div>
  );
};

export default MySummary;
