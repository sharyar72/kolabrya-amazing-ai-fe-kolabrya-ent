import { Tooltip } from '@mui/material';
import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify';
import { HttpService } from 'services/httpservice'
import { FileDataDetail } from 'utils/interfaces';
import CloseIcon from '@mui/icons-material/Close';
import Accordion from 'components/common/Accordian/AccordianComponent';
import { IoMdAdd } from 'react-icons/io';
import colors from 'styles/color';
import Loader from 'components/common/Loader/loader';
import { FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from '@reach/router';
import { useSelector } from 'react-redux';
import { RootState } from 'store/store';
import { useAppDispatch } from 'store/store-hooks';
import { fetchCaseDetails } from 'store/slices/caseFileSlice';
interface EditGenerateFileProps {
  caseUuid: string,
  editTrue: boolean,
  editing: (value: boolean) => void;
  stepHandler: () => void;
  backStepHandler: () => void;
  generatingFalse: () => void;

}
interface fileArray {
  fileName: string,
  fileUuid: string,
}
interface UploadedFileMetadata {
  fileName: string;
  blobPath: string;
  uploadUrl: string;
}
interface CaseFileData {
  requestUuid: string;
  fileIndexes: number[];
}
const EditGenerateFile: React.FC<EditGenerateFileProps> = ({ generatingFalse, caseUuid, editing, editTrue, stepHandler, backStepHandler }) => {
  const [caseFiles, setCaseFiles] = useState<fileArray[]>();
  const { caseFile, caseDocument, caseLoading, error } = useSelector((state: RootState) => state.fileCase);
  const dispatch = useAppDispatch();
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [caseDoc, setCaseDoc] = useState<any>()
  const fileLimit: any = import.meta.env.VITE_FILE_LIMIT;
  const [loading, setLoading] = useState(false)
  const [fileData, setFileData] = useState<FileDataDetail[]>([]);
  const [casefilesData, setCasefilesData] = useState<CaseFileData[]>([]);
  const [files, setFiles] = useState<(File[] | undefined)[]>([]);
  const navigate = useNavigate();
  const isFileTypeAllowed = (file: File): boolean => {
    const allowedFileTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'video/mp4',
      'video/webm',
      'audio/wav',
      'audio/mpeg',
      'audio/mp4',
    ];
    return allowedFileTypes.includes(file.type);
  };
  const getFile = async () => {
    await dispatch(fetchCaseDetails({ caseUuid: caseUuid })); // ✅ proper key
  };


  // 🛑 Ensure Redux updates before setting state
  useEffect(() => {
    if (caseFile && caseDocument) {
      setCaseFiles(caseFile);
      setCaseDoc(caseDocument);
    }
  }, [caseFile, caseDocument]);


  const getFileData = async () => {
    setLoading(true)
    try {
      const response = await HttpService.CoreApiGet('case-file-type/get');
      setFileData(response?.data?.body)
      setLoading(false)
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Something went wrong")
      setLoading(false)
    }
  }


  useEffect(() => {
    getFile();
    getFileData();
  }, [])
  const handleUploadFileChange = (event: React.ChangeEvent<HTMLInputElement>, index: number, requestUuid: string) => {
    const selectedFiles = event.target.files;

    if (selectedFiles) {
      const updatedFiles = [...files];


      const newFileIndexes: number[] = [];




      const totalFileIndexes = casefilesData.reduce((total: number, item) => total + (item.fileIndexes?.length || 0), 0);
      const totalFiles = caseDoc?.caseDoc?.reduce((total: number, item: any) => total + (item.caseFile?.length || 0), 0) || 0;
      const sumOfFiles = totalFiles + totalFileIndexes + selectedFiles.length;


      // Check if the current number of files plus the selected files exceeds the limit
      if (sumOfFiles > fileLimit) {
        toast.error(`You can only upload up to ${fileLimit} files.`);
        return;
      }


      // Loop through each selected file and handle them individually
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];

        // Check if the file type is allowed using the external functionm
        if (!isFileTypeAllowed(file)) {
          toast.error(`${file.name} is not an allowed file type.`);
          continue; // Skip this file and move to the next one
        }

        const fileIndex = updatedFiles.length; // New index for the current file (based on total files already present)

        // Add the new file to the appropriate index
        updatedFiles.push([file]); // Add new file to the files array
        newFileIndexes.push(fileIndex); // Push the new index for each uploaded file
      }

      setFiles(updatedFiles); // Update the state with all files (separate indexes for each file)

      // Check if the requestUuid already exists in casefilesData
      const existingData = casefilesData.find((data) => data.requestUuid === requestUuid);

      if (existingData) {
        // If the requestUuid exists, add the new fileIndexes to its fileIndexes
        existingData.fileIndexes = [...existingData.fileIndexes, ...newFileIndexes];
      } else {
        // Otherwise, create a new entry in casefilesData for this requestUuid
        const newEntry = {
          requestUuid, // Use the provided requestUuid directly
          fileIndexes: newFileIndexes, // Add the new indexes of the selected files
        };

        setCasefilesData([...casefilesData, newEntry]); // Add the new entry to the state
      }


    }
  };
  const handleUploadFileButtonClick = (index: number) => {
    if (fileInputRefs.current[index]) {
      fileInputRefs.current[index]?.click(); // Trigger the file input click
    }
  };
  const deleteFile = (id: string, value: string) => {
    setLoading(true);
    HttpService.CoreApiPost(`case/delete-file`, {
      caseUuid: caseUuid,
      fileUuid: id
    })
      .then((success) => {
        generatingFalse()
        setCaseDoc((prevDetail: any) => ({
          ...prevDetail,
          [value]: prevDetail[value]
            .map((doc: any) => ({
              ...doc,
              caseFile: doc.caseFile.filter((file: any) => file.fileUuid !== id)
            }))
            .filter((doc: any) => doc.caseFile.length > 0) // Remove empty caseFile objects
        }));
        toast.success('File deleted successfully');

      })
      .catch((err: any) => {
        console.error('Error deleting file:', err);
        toast.error(err?.response?.data?.message || 'Report generation is in progress. Changes are disabled until it is complete.');
      })
      .finally(() => {
        setLoading(false);
      });
  };
  const handleRemoveFile = (fileIndex: number, requestUuid: string) => {


    // Step 1: Remove the file index from the specific requestUuid
    const updatedCasefilesData = casefilesData.map((data) => {
      if (data.requestUuid === requestUuid) {
        // Remove the file index from the fileIndexes of the current requestUuid
        const newFileIndexes = data.fileIndexes.filter((index: number) => index !== fileIndex);

        return {
          ...data,
          fileIndexes: newFileIndexes,
        };
      }
      return data;
    });

    // Step 2: Update the fileIndexes for other requestUuids if they have a higher index
    const shiftedCasefilesData = updatedCasefilesData.map((data) => {
      // For every requestUuid, adjust all indexes greater than the removed index
      const updatedFileIndexes = data.fileIndexes.map((index: number) => {
        if (index > fileIndex) {
          return index - 1; // Shift indexes down by 1
        }
        return index;
      });

      return {
        ...data,
        fileIndexes: updatedFileIndexes,
      };
    });

    // Step 3: Filter out the case data where no files are left
    const filteredCasefilesData = shiftedCasefilesData.filter(
      (data) => data.fileIndexes.length > 0
    );

    // Step 4: Ensure that the indexes across all fileIndexes are unique (no duplication)
    const allIndexes = filteredCasefilesData.flatMap((data) => data.fileIndexes);
    const uniqueIndexes = [...new Set(allIndexes)]; // Remove duplicates

    // Step 5: Update the casefilesData with unique indexes
    const finalCasefilesData = filteredCasefilesData.map((data) => {
      const updatedFileIndexes = data.fileIndexes.filter((index: number) => uniqueIndexes.includes(index));
      return {
        ...data,
        fileIndexes: updatedFileIndexes,
      };
    });

    // Step 6: Update the state with the updated casefilesData
    setCasefilesData(finalCasefilesData);


    // Step 7: Remove the file from the files array
    setFiles((prevFiles) => {
      const newFilesArray = prevFiles.filter((_, index) => index !== fileIndex);


      return newFilesArray;
    });
  };



  const handleFormSubmission = async () => {
    // Check if both `caseDoc` and `files` are empty
    if ((caseDoc?.caseDoc?.length === 0 || caseDoc?.caseDoc?.length === undefined) && files?.length === 0) {
      toast.error('Please upload at least one document or file.');
      return;
    }

    // Check if `files` is empty but `caseDoc` is not
    if (files?.length === 0) {
      stepHandler(); // Navigate to the next step
      return;
    }

    // Proceed with form submission
    setLoading(true);

    try {
      // STEP 1: Get Presigned URLs for new files
      const filesToPresign = files.flatMap((fileArr) => {
        if (!fileArr || fileArr.length === 0) return [];
        const file = fileArr[0];
        return [{
          fileName: file.name,
          mimeType: file.type,
          size: file.size,
          fieldName: 'caseFiles'
        }];
      });

      const presignedResponse = await HttpService.CoreApiPost('case/presigned-urls', {
        caseUuid: caseUuid,
        files: filesToPresign
      });

      const presignedData = presignedResponse?.data?.body;
      if (!presignedData || !Array.isArray(presignedData)) {
        throw new Error("Failed to get presigned URLs");
      }

      // STEP 2: Upload each file to Blob Storage
      const uploadedFilesMetadata: UploadedFileMetadata[] = [];
      let fileCounter = 0;
      for (let i = 0; i < files.length; i++) {
        const fileArr = files[i];
        if (!fileArr || fileArr.length === 0) continue;

        const originalFile = fileArr[0];
        const presignedFileInfo = presignedData[fileCounter];

        if (!presignedFileInfo) continue;

        // Use PUT for BlockBlob upload
        await HttpService.Put(presignedFileInfo.uploadUrl, originalFile, {
          'x-ms-blob-type': 'BlockBlob',
          'Content-Type': 'application/octet-stream'
        });

        uploadedFilesMetadata.push({
          fileName: presignedFileInfo.fileName,
          blobPath: presignedFileInfo.blobPath,
          uploadUrl: presignedFileInfo.uploadUrl
        });

        fileCounter++;
      }

      // STEP 3: Map uploaded files back to their requestUuids
      // We need to match the indices in casefilesData with the metadata from uploadedFilesMetadata
      const finalCaseFilesData = casefilesData.map(item => {
        const mappedFiles = item.fileIndexes.map((idx: number) => uploadedFilesMetadata[idx]);
        return {
          requestUuid: caseUuid,
          caseFiles: mappedFiles
        };
      });

      // STEP 4: Submit the update
      // const endpoint = caseDocument?.userType === 'Assistant' ? `assistant/case/edit/${caseUuid}` : `case/update/${caseUuid}`7
      const endpoint = `add-file/${caseUuid}`;

      const payload = {
        caseFiles: finalCaseFilesData,
        // Include any other necessary fields if needed, but the user specifically asked for presigned logic transition
      };

      const response = await HttpService.CoreApiPost(endpoint, payload);

      if (response?.data?.message || response?.data?.body?.message) {
        toast.success(response?.data?.body?.message || response?.data?.message);
      }

      // Proceed with the next step after successful submission
      stepHandler();
      getFile();
      generatingFalse();
      editing(false);
      setCasefilesData([]);
      setFiles([]);

    } catch (error: any) {
      console.error("File Upload/Update Error:", error);
      toast.error(error.response?.data?.message || error.message || 'An error occurred while submitting the form.');
    } finally {
      setLoading(false);
    }
  };




  return (
    <>
      {caseLoading ? (
        <div className='flex justify-center items-center h-full'>
          <Loader />
        </div>
      ) : (
        <>
          <p className='font-medium text-center'>To ensure Kolabrya generates an accurate investigation report, please confirm the files you want to include for processing. Only relevant files should be included. You can upload up to {fileLimit} files in the following formats: .docx, .txt, and searchable .pdf.

            <br />  To upload files: Click the "+" button.
            <br /> To remove a file: Click the "X" at the end of the file name.</p>
          <Accordion open={true} key="files" title="Upload Files">
            <div>
              {fileData?.length ? (
                fileData.map((e: any, index: number) => (
                  <div className="flex flex-col gap-3 mt-5" key={index}>
                    <p>{e?.title}</p>
                    <div>
                      <input
                        type="file"
                        multiple
                        className="hidden"
                        ref={(el: HTMLInputElement | null) => {
                          if (fileInputRefs.current) {
                            fileInputRefs.current[index] = el;
                          }
                        }}
                        onChange={(event) =>
                          handleUploadFileChange(event, index, e?.requestUuid)
                        }
                      />
                      <button
                        onClick={() => handleUploadFileButtonClick(index)}
                        className={`text-[${colors.button}] rounded-md p-2 border-2 border-dashed w-full text-center border-[${colors.button}]`}
                      >
                        <IoMdAdd className="block mx-auto text-2xl" />
                      </button>
                    </div>
                    <div>
                      {caseDoc?.caseDoc?.length ? (
                        caseDoc.caseDoc.map((name: any, index: number) => (
                          <div key={index} className="flex gap-3 flex-wrap">
                            {name?.caseFile?.map((cases: any, caseIndex: number) =>
                              name?.requestUuid === e?.requestUuid ? (
                                <Tooltip title={cases?.fileName}>
                                  <div
                                    key={cases?.fileUuid || `${index}-${caseIndex}`}
                                    className="bg-[#e6f4ff] items-center text-[10px] mt-2 border-[#0090FF] cursor-pointer rounded-md border flex justify-between p-1"
                                  >
                                    <span onClick={() => {
                                      navigate(`${import.meta.env.VITE_CORE_BASE_VIDEO_URL}/download-file/${caseUuid}/${cases?.fileName}`)
                                    }}>
                                      {cases?.fileName?.length < 20
                                        ? cases?.fileName
                                        : `${cases?.fileName.slice(0, 20)}...`}
                                    </span>
                                    <CloseIcon
                                      sx={{ fontSize: "12px" }}
                                      className="cursor-pointer ml-1"
                                      onClick={() =>
                                        deleteFile(cases?.fileUuid, "caseDoc")
                                      }
                                    />
                                  </div>
                                </Tooltip>
                              ) : null
                            )}
                          </div>
                        ))
                      ) : null}
                    </div>
                    {casefilesData?.map((outerFile) => {
                      if (outerFile?.requestUuid !== e?.requestUuid) return null;
                      return (
                        <div
                          className="flex gap-3 flex-wrap"
                          key={`outer-${outerFile.requestUuid}`}
                        >
                          {outerFile?.fileIndexes?.map((file: any, index: number) => {
                            const fileData = files?.[file];
                            const fileName =
                              Array.isArray(fileData) && fileData[0]?.name
                                ? fileData[0].name
                                : "Unnamed File";
                            return (
                              <Tooltip
                                title={fileName}
                                key={`${outerFile.requestUuid}-${index}`}
                              >
                                <div className="bg-[#e6f4ff] items-center text-[10px] mt-2 border-[#0090FF] cursor-pointer rounded-md border flex justify-between p-1">
                                  {fileName.length > 20
                                    ? `${fileName.slice(0, 15)}...`
                                    : fileName}
                                  <CloseIcon
                                    sx={{ fontSize: "12px" }}
                                    className="cursor-pointer ml-1"
                                    onClick={() =>
                                      handleRemoveFile(file, outerFile?.requestUuid)
                                    }
                                  />
                                </div>
                              </Tooltip>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                ))
              ) : null}
            </div>
          </Accordion>
          <div className="flex  items-center justify-between">
            <FaArrowLeft
              onClick={backStepHandler}
              className={`cursor-pointer text-[${colors.secondary}]`}
            />
            <button

              onClick={handleFormSubmission}
              className={`bg-[${colors?.button}] p-1 px-10 font-medium text-white rounded-full`}
            >
              {loading ? "Saving..." : "Next"}
            </button>
            <div></div>
          </div>
        </>
      )
        //  : (
        //   <div className="p-5">
        //     {caseFiles?.length ? (
        //       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        //         {caseFiles.map((file) => (
        //           <div
        //             key={file.fileUuid}
        //             className="p-4 border border-gray-200 rounded-lg shadow-md hover:shadow-lg transition-shadow"
        //           >
        //             <h3 className="text-lg font-semibold text-gray-800">
        //               {file.fileName}
        //             </h3>
        //           </div>
        //         ))}
        //       </div>
        //     ) : (
        //       <p className="text-center text-gray-500">
        //         No case files available to display.
        //       </p>
        //     )}
        //     <button
        //       onClick={() => editing(true)}
        //       className={`block mx-auto mt-10 bg-[${colors.secondary}] px-5 p-1 text-white rounded-md w-24`}
        //     >
        //       Edit
        //     </button>
        //   </div>
        // )
      }
    </>


  )
}

export default EditGenerateFile
