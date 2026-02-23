import React, { useEffect, useState } from "react";
import {
  MenuItem,
  Button,
  Box,
  Typography,
  InputLabel,
  Select,
  FormControl,
  Chip,
  IconButton,
} from "@mui/material";
import { DateTime } from "luxon";
import { useSelector } from "react-redux";
import { RootState } from "store/store";
import { useAppDispatch } from "store/store-hooks";
import { fetchCaseDetails } from "store/slices/caseFileSlice";
import { useForm, Controller } from "react-hook-form";
import Input from "components/form/Input";
import { HttpService } from "services/httpservice";
import regex from "utils/regex";
import { IoMdAdd } from "react-icons/io";
import { FaMinus, FaRegTrashAlt } from "react-icons/fa";
import colors from "styles/color";
import { toast } from "react-toastify";
import Loader from "components/common/Loader/loader";
import DeleteIcon from '@mui/icons-material/Delete';
import { FaArrowLeftLong } from "react-icons/fa6";
import { RoomService } from "services/roomservice";

interface InterviewFormProps {
  onClose: () => void;
  caseUuid: string;
  singleCase: any; // Single case data for edit mode
  getInterviewData: () => void;
  setSingleCase: (data: any) => void,
}

const InterviewForm: React.FC<InterviewFormProps> = ({ onClose, caseUuid, singleCase, getInterviewData, setSingleCase }) => {
  const dispatch = useAppDispatch();

  const { caseFile } = useSelector((state: RootState) => state.fileCase);
  const [getLoading, setGetLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fields, setFields] = useState<any[]>([]);

  const {
    register,
    reset,
    handleSubmit,
    setValue,
    trigger,
    watch,
    control,
    formState: { errors },
  } = useForm({
    mode: "onTouched",
  });

  const getFile = async (caseuuid: string) => {
    await dispatch(fetchCaseDetails({ caseUuid: caseUuid })); // ✅ proper key
  };

  // useEffect to fetch case details (if needed)
  useEffect(() => {
    getFile(caseUuid)
  }, [caseUuid]);

  useEffect(() => {
    if (fields && singleCase) {
      const dropdownvalue = fields.find((option: any) => option?.type === 'drop-down');

      if (dropdownvalue) {
        const selectedInterview = dropdownvalue.interviewTypeDetails?.find(
          (option: any) => option.title === singleCase?.interviewType
        );

        if (selectedInterview) {
          setValue("interviewType", selectedInterview.requestUuid);
        }
      }
    }
  }, [fields, singleCase]);
  useEffect(() => {
    const fetchFormData = async () => {
      setGetLoading(true);
      try {
        const response = await HttpService.CoreApiGet(`case-interview/get-form/${caseUuid}`);
        const data = response?.data?.body;
        if (data?.length && Array.isArray(data)) {
          setFields(data);
        }


        data.forEach((field: any) => {
          setValue(field.key, field.type === "multi-dropdown" ? [] : "");
        });

        if (singleCase) {
          // If singleCase exists, fill the form with existing data for editing
          singleCase.interviewQuestion.forEach((question: string, index: number) => {
            setValue(`interviewQuestion[${index}]`, question);
          });
          // Pre-fill other fields
          setValue("interviewRole", singleCase.interviewRole);
          setValue("interviewName", singleCase.interviewName);
          setValue("interviewGoal", singleCase.interviewGoal);
          setValue("interviewDate", singleCase.interviewDate);
          setValue("interviewLink", singleCase.interviewLink);




          // Handle multi-dropdown specifically
          const multiDropdownField = data.find((field: any) => field.type === "multi-dropdown");
          if (multiDropdownField && singleCase.fileDetails) {
            let parsedFileDetails;
            try {
              parsedFileDetails = typeof singleCase.fileDetails === "string"
                ? JSON.parse(singleCase.fileDetails)
                : singleCase.fileDetails;
            } catch (error) {
              console.error("Error parsing fileDetails:", error);
              parsedFileDetails = { caseDetails: [] }; // Provide a default value
            }

            if (parsedFileDetails?.caseDetails) {
              // Extract file names from existing data and set the form value
              const selectedFileNames = parsedFileDetails.caseDetails.map((detail: any) => detail.fileName);
              setValue(multiDropdownField.key, selectedFileNames);
            }
          }
        }
        setGetLoading(false);
      } catch (error: any) {
        console.error("Error fetching form data:", error);
        toast.error(error?.response?.data?.message || 'Something Went Wrong');
        setGetLoading(false);
      }
    };

    fetchFormData();
  }, [dispatch, caseUuid, setValue, singleCase]);  // Re-run when singleCase changes
  console.log({ singleCase });


  const onSubmit = async (formData: any) => {
    setLoading(true); // Start loader

    // Ensure interviewQuestion is always an array
    if (!Array.isArray(formData.interviewQuestion)) {
      formData.interviewQuestion = [];
    }

    const payload: any = { ...formData };

    // Handle fileDetails from multi-dropdown
    fields.forEach((field) => {
      if (field.type === "multi-dropdown") {
        const selectedFileNames: string[] = formData[field.key] || [];

        const caseDetails = selectedFileNames.map((fileName: string) => {
          const fileData = field.fileNames?.find((file: any) => file.fileName === fileName);
          return {
            fileUuid: fileData?.fileUuid || "",
            fileName,
          };
        });

        payload.fileDetails = {
          caseUuid,
          caseDetails,
        };
      }
    });

    try {
      if (singleCase) {
        payload.caseUuid = caseUuid;
        payload.requestUuid = singleCase.requestUuid;

        const updatedFields: any = {};

        Object.keys(formData).forEach((key) => {
          let oldVal = singleCase[key];
          let newVal = formData[key];

          // Handle interviewType (title vs requestUuid)
          if (key === "interviewType") {
            const matched = fields[0]?.interviewTypeDetails?.find(
              (type: any) => type.title === oldVal && type.requestUuid === newVal
            );
            console.log({ matched });

            if (!matched) {
              updatedFields[key] = newVal;
            }
          }

          // Handle date comparison up to minute (2025-06-12T20:44)
          else if (key === "interviewDate") {
            const oldDate = oldVal?.slice(0, 16);
            const newDate = newVal?.slice(0, 16);
            if (oldDate !== newDate) {
              updatedFields[key] = newVal;
              updatedFields["joinAt"] = formatWithBrowserTimezone(newVal); // 👈 Add joinAt here
            }
          }


          // Handle arrays like interviewQuestion
          else if (Array.isArray(newVal)) {
            const oldArray = Array.isArray(oldVal) ? oldVal : [];
            if (JSON.stringify(oldArray) !== JSON.stringify(newVal)) {
              updatedFields[key] = newVal;
            }
          }

          // General primitive comparison
          else {
            if (newVal !== oldVal) {
              updatedFields[key] = newVal;
            }
          }
        });

        // Always include fileDetails if applicable
        if (payload.fileDetails) {
          updatedFields.fileDetails = payload.fileDetails;
        }

        const response = await HttpService.CoreApiPost(`case-interview/edit-interview`, {
          ...updatedFields,
          caseUuid,
          requestUuid: singleCase.requestUuid,
        });

        toast.success(response?.data?.body?.message);
        reset();
        getInterviewData();
        onClose();
      } else {
        // Create flow
        const response = await HttpService.CoreApiPost("case-interview/create", payload);
        toast.success(response?.data?.body?.message);

        if (payload?.interviewDate) {
          await RoomService.createRoom(
            payload?.interviewName,
            payload.interviewLink,
            payload.otherContext,
            payload.agenda,
            formatWithBrowserTimezone(payload?.interviewDate),
            new Date().toDateString(),
            new Date().toTimeString(),
            response?.data?.body?.requestUuid
          );
        }

        getInterviewData();
        onClose();
        reset(); // Reset after success
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Something went wrong");
      setLoading(false);
    } finally {
      setLoading(false); // Stop loader
    }
  };


  const backToMain = () => {

    reset()
    setSingleCase(undefined)
    onClose()

  }


  console.log(new Date().toTimeString(), "current date");
  useEffect(() => {
    const subscription = watch((value) => {
      console.log("Live Form Watch Values:", value); // 🔄 Real-time form state
    });
    return () => subscription.unsubscribe();
  }, [watch]);
  function formatWithBrowserTimezone(dateString: string): string {
    const dt = DateTime.fromISO(dateString, { zone: 'local' });
    console.log({ dt });

    return dt.toISO({ includeOffset: true }); // returns with +05:00, etc.
  }

  const now = DateTime.local(); // will use updated system timezone
  console.log(now.toISO({ includeOffset: true }), "current time"); // returns with +05:00,


  return (
    <Box>
      {getLoading ? <Loader /> : (
        <Box>
          <FaArrowLeftLong className="cursor-pointer text-lg" onClick={backToMain} />
          <Box sx={{ maxWidth: 600, mx: "auto", p: 3, boxShadow: 3, borderRadius: 2, bgcolor: "white", mt: 2 }}>
            <Typography variant="h5" gutterBottom>
              {singleCase ? "Edit Interview Details" : "Add Interview Details"}
            </Typography>
            <form className="flex flex-col gap-2" onSubmit={handleSubmit(onSubmit)}>
              {fields.map((field) => (
                <Box key={field.requestUuid} marginY={1}>
                  {/* Dropdown */}
                  {field.type === "drop-down" && (
                    <>
                      <InputLabel>{field.title + (field.required ? " *" : "")}</InputLabel>
                      <FormControl fullWidth>
                        <Controller
                          name={field.key}
                          // placeholder={field?.placeholder ? field?.placeholder : ""}
                          control={control}
                          rules={{ required: field.required ? "This field is required" : false }}
                          render={({ field: { onChange, value } }) => (
                            <Select value={value || ""} onChange={onChange}>
                              {field.interviewTypeDetails?.map((option: any) => (
                                <MenuItem key={option.requestUuid} value={option.requestUuid}>
                                  {option.title}
                                </MenuItem>
                              ))}
                            </Select>
                          )}
                        />
                      </FormControl>
                      {errors[field.key] && (
                        <Typography fontSize={10} color="error">
                          {field.title} is required
                        </Typography>
                      )}
                    </>
                  )}

                  {/* Text, Text-Area, Date-Time */}
                  {["text", "date-time", "link"].includes(field.type) && (
                    <>
                      <InputLabel>{field.title} {field?.required ? "*" : ''}</InputLabel>
                      <Controller
                        name={field.key}
                        control={control}
                        rules={{
                          required: field.required ? "This field is required" : false,
                          pattern: field.type === "link" ? { value: regex.zoomLink, message: "Enter a valid URL" } : undefined
                        }}
                        render={({ field: { onChange, onBlur, value } }) => (


                          <Input
                            placeholder={field?.placeholder ? field?.placeholder : ""}
                            name={field.key}
                            control={control}
                            fullWidth
                            type={field.type === "date-time" ? "datetime-local" : "text"}
                            // min={field.type === "date-time" ? new Date().toISOString().slice(0, 16) : undefined} // Prevents past dates
                            onChange={onChange}
                            onBlur={onBlur}
                            value={value || ""}
                            multiline={field.type === "text-area"}
                            rows={field.type === "text-area" ? 5 : undefined}
                          />
                        )}
                      />
                    </>

                  )}

                  {field.type === "text-area" && (
                    <div>
                      <InputLabel>{field.title} {field?.required ? "*" : ""}</InputLabel>
                      {(Array.isArray(watch(field.key)) ? watch(field.key) : [""]).map((_: any, index: number) => (
                        <Box key={index} display="flex" gap={1} alignItems="center">
                          <Controller
                            name={`${field.key}[${index}]`}
                            control={control}
                            rules={{
                              required: field.required ? "This field is required" : false,
                            }}
                            render={({ field: { onChange, value } }) => (
                              <Input
                                placeholder={field?.placeholder ? field?.placeholder : ""}
                                name={field.key}
                                fullWidth
                                multiline
                                rows={1}
                                onChange={onChange}
                                value={value || ""}

                              />
                            )}
                          />
                          <button
                            onClick={() => {
                              const values = Array.isArray(watch(field.key)) ? watch(field.key) : [""];
                              setValue(field.key, values.filter((_: any, i: number) => i !== index));
                            }}
                            className="bg-red-600 text-white p-2 rounded-md"
                            // sx={{paddingY : 2 , backgroundColor: 'red', display: 'flex', mx: "auto", color: "white", textAlign: "center", justifyContent: "center" }}
                            disabled={(watch(field.key) || []).length === 1}
                          >
                            <FaRegTrashAlt className="text-center " />
                          </button>
                        </Box>
                      ))}

                      <button
                        className={`bg-[${colors.button}] text-white p-1 mt-3 rounded-md block mx-auto`}
                        // sx={{ backgroundColor: colors?.button, display: 'flex', mx: "auto", color: "white", textAlign: "center", mt: 1, justifyContent: "center" }}
                        onClick={() => {
                          const values = Array.isArray(watch(field.key)) ? watch(field.key) : [""];
                          setValue(field.key, [...values, ""]);
                        }}
                      >
                        <IoMdAdd className="text-center text-xl" />
                      </button>
                    </div>
                  )}

                  {/* Multi-Select Dropdown */}
                  {field.type === "multi-dropdown" && (
                    <>
                      <InputLabel>{field.title}</InputLabel>
                      <FormControl fullWidth>
                        <Controller
                          name={field.key}
                          control={control}
                          render={({ field: { onChange, value } }) => (
                            <>
                              <Select
                                placeholder={field?.placeholder ? field?.placeholder : ""}
                                multiple
                                value={value || []} // Value should be an array of filenames
                                onChange={onChange}
                              >
                                {field.fileNames?.map((file: any) => (
                                  <MenuItem key={file.fileUuid} value={file.fileName}>
                                    {file.fileName}
                                  </MenuItem>
                                ))}
                              </Select>

                              {/* Selected Files Chips - BELOW DROPDOWN */}
                              <Box sx={{ mt: 1, display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                                {value?.map((fileName: any) => (
                                  <Chip
                                    key={fileName}
                                    label={fileName}
                                    onDelete={() => {
                                      onChange(value.filter((item: string) => item !== fileName));
                                    }}
                                  />
                                ))}
                              </Box>
                            </>
                          )}
                        />
                      </FormControl>
                      {errors[field.key] && (
                        <Typography fontSize={10} color="error">
                          {field.title} is required
                        </Typography>
                      )}
                    </>
                  )}

                </Box>
              ))}

              <Button disabled={loading} sx={{ background: colors?.button }} type="submit" variant="contained" color="primary" fullWidth>
                {loading ? 'Saving...' : 'Save Interview Details'}
              </Button>
            </form>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default InterviewForm;