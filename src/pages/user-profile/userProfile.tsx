import { Box, CircularProgress, Dialog, IconButton, InputAdornment, Typography, Paper, Grid } from "@mui/material";
import { DashboardLayout } from "layout"
import LockIcon from '@mui/icons-material/Lock';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import ContactSupportIcon from '@mui/icons-material/ContactSupport';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import DescriptionIcon from '@mui/icons-material/Description';
import CloseIcon from '@mui/icons-material/Close';
import Input from "components/form/Input";
import Button from "components/common/Button";
import { changeUserPassword } from "types/form.types";
import { useForm } from "react-hook-form";
import { Button as Buttons } from "@mui/material";
import { useEffect, useState } from "react";
import { HttpService } from "services/httpservice";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Visibility from "@mui/icons-material/Visibility";
import { UserService } from "services/userservice";
import TrainKolabrya from "./train-kolabrya";
import ReactPasswordChecklist from "react-password-checklist";
import { validatePassword } from "components/validate-password/validate-password";
import { toast } from "react-toastify";
import colors from "styles/color";
import { GetMenuItems } from "components/Menu-Items/menu-items";

interface CaseDetail {
    fileName: string;
    fileUuid: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_FILES = 10;
const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'txt'];

const UserProfile = () => {
    const [isDelete, setIsDelete] = useState(false);
    const trainKolabrya = process.env.REACT_TRAIN_KOLABRYA;
    const [buttonLoading, setButtonLoading] = useState(false);
    const [loader, setLoader] = useState<boolean>(false);
    const { handleSubmit, control, watch, reset } = useForm<changeUserPassword>({
        defaultValues: {
            currPassword: "",
            newPassword: "",
            assistantName: ""
        },
        mode: "onTouched",
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const newPassword = watch('newPassword', '');

    const handleClickShowPassword = () => setShowPassword((show) => !show);
    const handleClickShowNewPassword = () => setShowNewPassword((show) => !show);

    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [uploadLoading, setUploadLoading] = useState(false);
    const [existingFiles, setExistingFiles] = useState<any[]>([]);

    const getFile = async () => {
        try {
            const response = await HttpService.CoreApiGet('get-upload-policy');
            if (response?.data?.body) {
                setExistingFiles(response.data.body);
            }
        } catch (error) {
            console.error("Error fetching policy files", error);
        }
    }

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (existingFiles.length > 0) return; // Prevent selection if files already exist

        const files = event.target.files;
        if (files) {
            const fileArray = Array.from(files);

            // Check total files limit
            if (selectedFiles.length + fileArray.length > MAX_FILES) {
                toast.error(`You can only upload a maximum of ${MAX_FILES} policy documents.`);
                event.target.value = "";
                return;
            }

            const validFiles: File[] = [];
            for (const file of fileArray) {
                // Check extension
                const extension = file.name.split('.').pop()?.toLowerCase();
                if (!extension || !ALLOWED_EXTENSIONS.includes(extension)) {
                    toast.error(`${file.name} has an unsupported format. Please use PDF, DOCX, or TXT.`);
                    continue;
                }

                // Check file size
                if (file.size > MAX_FILE_SIZE) {
                    toast.error(`${file.name} exceeds the 10MB size limit.`);
                    continue;
                }

                validFiles.push(file);
            }

            if (validFiles.length > 0) {
                setSelectedFiles((prev) => [...prev, ...validFiles]);
            }
        }
        // Reset the input value so the same file can be selected again if removed
        event.target.value = "";
    };

    const removeFile = (index: number) => {
        setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    };

    const handlePolicySave = async () => {
        if (selectedFiles.length === 0) return;
        setUploadLoading(true);

        try {
            // STEP 1: Get Pre-signed URLs
            const filesToPresign = selectedFiles.map(file => ({
                fileName: file.name,
                mimeType: file.type || 'application/octet-stream',
                size: file.size,
                fieldName: 'caseFiles'
            }));

            const presignedResponse = await HttpService.CoreApiPost('upload-policy/presigned-urls', {
                files: filesToPresign
            });

            const presignedBody = presignedResponse?.data?.body;
            const blobs = presignedBody?.blob;
            const caseUuuids = presignedBody?.caseUuid;

            if (!blobs || !Array.isArray(blobs)) {
                throw new Error("Failed to get presigned URLs");
            }

            // STEP 2: Upload each file to Blob Storage
            const caseFilesUploadResults = [];

            for (let i = 0; i < blobs.length; i++) {
                const presignedFile = blobs[i];
                const originalFile = selectedFiles[i];

                // Upload content to the presigned URL
                await HttpService.Put(presignedFile.uploadUrl, originalFile, {
                    'x-ms-blob-type': 'BlockBlob',
                    'Content-Type': 'application/octet-stream'
                });

                caseFilesUploadResults.push({
                    fileName: presignedFile.fileName,
                    blobPath: presignedFile.blobPath,
                    uploadUrl: presignedFile.uploadUrl
                });
            }

            // STEP 3: Finalize the upload
            const finalizeResponse = await HttpService.CoreApiPost('upload-policy/add-file', {
                requestUuid: caseUuuids,
                caseFiles: caseFilesUploadResults
            });

            if (finalizeResponse?.data?.code === 200 || finalizeResponse?.data?.status === "success") {
                toast.success(finalizeResponse?.data?.message || "Policy documents uploaded successfully");
                setSelectedFiles([]);
                getFile(); // Refetch the existing files to update the UI
            } else {
                toast.success("Policy documents uploaded successfully");
                setSelectedFiles([]);
                getFile();
            }
        } catch (error: any) {
            console.error("Policy Upload Error:", error);
            toast.error(error?.response?.data?.message || error?.message || "Failed to upload policy documents");
        } finally {
            setUploadLoading(false);
        }
    };

    const deleteCalendar = async () => {
        setButtonLoading(true);
        try {
            const deleteResponse = await HttpService.CoreApiPostWithoutBody('users/calendar/delete')
            if (deleteResponse.data.code == 200) {
                setIsDelete(false);
                toast.success("Calendar disconnected successfully");
            }
        } catch (error) {
            console.log("error", error);
        } finally {
            setButtonLoading(false);
        }
    };

    const changePasswordHandler = async (obj: any) => {
        const object = {
            currPassword: obj.currPassword,
            newPassword: obj.newPassword,
        };

        try {
            setLoader(true);
            const response = await HttpService.CoreApiPost("users/updatePassword", object);
            if (response) {
                toast.success(response?.data?.message || "Password Updated Successfully");
                reset({ currPassword: "", newPassword: "" });
            }
        }
        catch (error: any) {
            if (error.response && error.response.data && error.response.data.message) {
                toast.error(error?.response?.data?.message || "Password not updated");
            } else {
                console.error("Unexpected error during password reset:", error);
                toast.error("An unexpected error occurred");
            }
        } finally {
            setLoader(false);
        }
    };

    const assistantNameState = watch("assistantName")
    const [assistantLoader, setAssistantLoader] = useState(false)
    const handleAssistantName = async () => {
        try {
            if (!assistantNameState) return;
            setAssistantLoader(true)
            await UserService.changeAssistantName(assistantNameState)
            toast.success("Assistant name updated successfully");
        } catch (error) {
            console.log("error", error)
            toast.error("Failed to update assistant name");
        } finally {
            setAssistantLoader(false)
        }
    }

    useEffect(() => {
        (async () => {
            try {
                const response = await UserService.getAssistantName()
                reset({
                    assistantName: response?.data?.body[0]?.botName || ""
                })
            } catch (error) {
                console.error("Error fetching assistant name", error);
            }
        })()
        getFile();
    }, [reset])

    return (
        <DashboardLayout menuItems={GetMenuItems()} heading="Settings">
            <Box sx={{ height: '85vh', px: 2, pb: 4, overflowY: 'auto', bgcolor: '#F9FAFB' }}>
                <Box sx={{ py: 3 }}>
                    {trainKolabrya ? <TrainKolabrya /> : null}
                </Box>

                <Grid container spacing={4}>
                    {/* Main Settings Card */}
                    <Grid item xs={12}>
                        <Paper
                            elevation={0}
                            sx={{
                                borderRadius: "12px",
                                overflow: "hidden",
                                border: '1px solid #EAECF0',
                                boxShadow: '0 1px 3px rgba(16, 24, 40, 0.1)'
                            }}
                        >
                            <Box sx={{
                                background: `linear-gradient(90deg, ${colors.secondary} 0%, #004d85 100%)`,
                                p: 2.5,
                                color: "#ffffff",
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2
                            }}>
                                <Typography sx={{ fontSize: "1.25rem", fontWeight: "700" }}>
                                    Profile & Settings
                                </Typography>
                            </Box>

                            <Box sx={{ p: { xs: 2.5, md: 4 } }}>
                                <Typography sx={{ display: "flex", gap: 1.5, alignItems: "center", fontSize: "1.1rem", fontWeight: 700, color: '#101828', mb: 3 }}>
                                    <LockIcon sx={{ color: colors.secondary }} fontSize="small" />
                                    Change Password
                                </Typography>

                                <form onSubmit={handleSubmit((data) => changePasswordHandler(data))}>
                                    <Grid container spacing={3}>
                                        <Grid item xs={12} md={6}>
                                            <Input
                                                label="Current Password"
                                                name="currPassword"
                                                control={control}
                                                placeholder="Enter current password"
                                                rules={{ required: "Current Password is required" }}
                                                type={showPassword ? "text" : "password"}
                                                endicon={
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={handleClickShowPassword} edge="end">
                                                            {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                }
                                            />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <Input
                                                label="New Password"
                                                name="newPassword"
                                                control={control}
                                                placeholder="Enter new password"
                                                rules={{ required: "New Password is required" }}
                                                type={showNewPassword ? "text" : "password"}
                                                endicon={
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={handleClickShowNewPassword} edge="end">
                                                            {showNewPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12}>
                                            <Box sx={{
                                                p: 2,
                                                bgcolor: '#F9FAFB',
                                                borderRadius: '8px',
                                                border: '1px solid #F2F4F7',
                                                '.password-checklist': {
                                                    fontSize: '0.85rem',
                                                    fontFamily: 'inherit'
                                                }
                                            }}>
                                                <ReactPasswordChecklist
                                                    rules={["minLength", "specialChar", "number", "capital"]}
                                                    minLength={5}
                                                    value={newPassword}
                                                    className="password-checklist"
                                                />
                                            </Box>
                                        </Grid>

                                        <Grid item xs={12} md={4}>
                                            <Button
                                                label="Update Password"
                                                type="submit"
                                                disabled={!validatePassword(newPassword)}
                                                loading={loader}
                                                sx={{
                                                    width: "100%",
                                                    py: 1.25,
                                                    fontSize: "0.9rem",
                                                    fontWeight: 600,
                                                    background: colors.secondary,
                                                    ":hover": { background: "#005da6" },
                                                    borderRadius: '8px'
                                                }}
                                            />
                                        </Grid>
                                    </Grid>
                                </form>
                            </Box>
                        </Paper>
                    </Grid>

                    {/* Upload Policy Documents Section */}
                    <Grid item xs={12}>
                        <Paper
                            elevation={0}
                            sx={{
                                p: 3,
                                borderRadius: "12px",
                                border: '1px solid #EAECF0',
                                boxShadow: '0 1px 3px rgba(16, 24, 40, 0.1)',
                                transition: '0.3s',
                                '&:hover': { boxShadow: '0 4px 12px rgba(16, 24, 40, 0.08)' }
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                                <CloudUploadIcon sx={{ color: colors.secondary }} fontSize="small" />
                                <Typography sx={{ fontSize: "1.1rem", fontWeight: "700", color: '#101828' }}>
                                    Upload policy document(s)
                                </Typography>
                            </Box>

                            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                Upload your company's policy documents to help Kolabrya understand your organizational context and provide more accurate assistance.
                            </Typography>

                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                                <Box>
                                    <input
                                        type="file"
                                        multiple
                                        id="policy-upload-input"
                                        style={{ display: 'none' }}
                                        onChange={handleFileChange}
                                        accept=".pdf,.docx,.txt"
                                        disabled={existingFiles.length > 0}
                                    />
                                    <label htmlFor="policy-upload-input">
                                        <Buttons
                                            component="span"
                                            variant="outlined"
                                            disabled={existingFiles.length > 0}
                                            startIcon={<FileUploadIcon />}
                                            sx={{
                                                textTransform: 'none',
                                                borderColor: colors.secondary,
                                                color: colors.secondary,
                                                borderRadius: '8px',
                                                px: 3,
                                                py: 1,
                                                '&:hover': { borderColor: '#005da6', bgcolor: '#F0F7FF' },
                                                '&.Mui-disabled': { borderColor: '#E4E7EC', color: '#98A2B3' }
                                            }}
                                        >
                                            {existingFiles.length > 0 ? "Uploaded" : "Click to Upload"}
                                        </Buttons>
                                    </label>
                                    <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
                                        {existingFiles.length > 0
                                            ? "Policy documents have already been uploaded."
                                            : "Supported formats: PDF, DOCX, TXT. Max size: 10MB per file."}
                                    </Typography>
                                </Box>

                                {existingFiles.length > 0 && (
                                    <Box sx={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: 1.5,
                                        p: 2,
                                        bgcolor: '#F9FAFB',
                                        borderRadius: '12px',
                                        border: '1px solid #EAECF0'
                                    }}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#344054' }}>
                                            Uploaded Policy Documents ({existingFiles.length})
                                        </Typography>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                                            {existingFiles.map((file, index) => (
                                                <Box
                                                    key={index}
                                                    sx={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 1,
                                                        bgcolor: '#ffffff',
                                                        border: '1px solid #D0D5DD',
                                                        borderRadius: '8px',
                                                        pl: 1.5,
                                                        pr: 1.5,
                                                        py: 0.75,
                                                        boxShadow: '0 1px 2px rgba(16, 24, 40, 0.05)'
                                                    }}
                                                >
                                                    <DescriptionIcon sx={{ color: colors.secondary, fontSize: 18 }} />
                                                    <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                        {file.fileName || file.name}
                                                    </Typography>
                                                </Box>
                                            ))}
                                        </Box>
                                    </Box>
                                )}

                                {selectedFiles.length > 0 && (
                                    <Box sx={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: 1.5,
                                        p: 2,
                                        bgcolor: '#F9FAFB',
                                        borderRadius: '12px',
                                        border: '1px solid #EAECF0'
                                    }}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#344054' }}>
                                            Selected Files ({selectedFiles.length})
                                        </Typography>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                                            {selectedFiles.map((file, index) => (
                                                <Box
                                                    key={index}
                                                    sx={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 1,
                                                        bgcolor: '#ffffff',
                                                        border: '1px solid #D0D5DD',
                                                        borderRadius: '8px',
                                                        pl: 1.5,
                                                        pr: 1,
                                                        py: 0.75,
                                                        boxShadow: '0 1px 2px rgba(16, 24, 40, 0.05)'
                                                    }}
                                                >
                                                    <DescriptionIcon sx={{ color: colors.secondary, fontSize: 18 }} />
                                                    <Typography variant="body2" sx={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                        {file.name}
                                                    </Typography>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => removeFile(index)}
                                                        sx={{ color: '#667085', '&:hover': { color: '#D92D20' } }}
                                                    >
                                                        <CloseIcon sx={{ fontSize: 16 }} />
                                                    </IconButton>
                                                </Box>
                                            ))}
                                        </Box>
                                    </Box>
                                )}

                                <Button
                                    onClick={handlePolicySave}
                                    loading={uploadLoading}
                                    label="Save Documents"
                                    disabled={selectedFiles.length === 0 || existingFiles.length > 0}
                                    sx={{
                                        alignSelf: "flex-start",
                                        px: 4,
                                        background: colors.secondary,
                                        ":hover": { background: "#005da6" },
                                        '&.Mui-disabled': { background: '#E4E7EC' }
                                    }}
                                />
                            </Box>
                        </Paper>
                    </Grid>

                    {/* Assistant and Contact Grid */}
                    <Grid item xs={12} md={6}>
                        <Paper
                            elevation={0}
                            sx={{
                                p: 3,
                                borderRadius: "12px",
                                border: '1px solid #EAECF0',
                                height: '100%',
                                boxShadow: '0 1px 3px rgba(16, 24, 40, 0.1)',
                                transition: '0.3s',
                                '&:hover': { boxShadow: '0 4px 12px rgba(16, 24, 40, 0.08)' }
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                                <SmartToyIcon sx={{ color: colors.secondary }} fontSize="small" />
                                <Typography sx={{ fontSize: "1.1rem", fontWeight: "700", color: '#101828' }}>
                                    Assistant Identity
                                </Typography>
                            </Box>

                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                                Give your Kolabrya assistant a custom name that will appear in your case reports.
                            </Typography>

                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                                <Input
                                    label="Assistant Name"
                                    name="assistantName"
                                    control={control}
                                    placeholder="e.g. Kolabrya Legal Assistant"
                                />
                                <Button
                                    onClick={handleAssistantName}
                                    loading={assistantLoader}
                                    label="Save Name"
                                    sx={{
                                        alignSelf: "flex-start",
                                        px: 4,
                                        background: colors.secondary,
                                        ":hover": { background: "#005da6" }
                                    }}
                                />
                            </Box>
                        </Paper>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Paper
                            elevation={0}
                            sx={{
                                p: 3,
                                borderRadius: "12px",
                                border: '1px solid #EAECF0',
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                boxShadow: '0 1px 3px rgba(16, 24, 40, 0.1)',
                                transition: '0.3s',
                                '&:hover': { boxShadow: '0 4px 12px rgba(16, 24, 40, 0.08)' }
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                                <ContactSupportIcon sx={{ color: colors.secondary }} fontSize="small" />
                                <Typography sx={{ fontSize: "1.1rem", fontWeight: "700", color: '#101828' }}>
                                    Support & Help
                                </Typography>
                            </Box>

                            <Typography variant="body2" color="text.secondary" sx={{ mb: 'auto', lineHeight: 1.6 }}>
                                Have questions or need technical assistance? Our team is here to help you get the most out of Kolabrya.
                                We typically respond to all inquiries within 24 hours.
                            </Typography>

                            <Box sx={{
                                mt: 3,
                                p: 2,
                                bgcolor: '#F9FAFB',
                                borderRadius: '8px',
                                border: '1px dashed #D0D5DD',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}>
                                <Box>
                                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase' }}>
                                        Email Support
                                    </Typography>
                                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                                        info@kolabrya.com
                                    </Typography>
                                </Box>
                                <Buttons
                                    variant="outlined"
                                    size="small"
                                    onClick={() => window.location.href = "mailto:info@kolabrya.com"}
                                    sx={{
                                        borderRadius: '6px',
                                        textTransform: 'none',
                                        borderColor: colors.secondary,
                                        color: colors.secondary,
                                        '&:hover': { borderColor: '#005da6', bgcolor: '#F0F7FF' }
                                    }}
                                >
                                    Contact Us
                                </Buttons>
                            </Box>
                        </Paper>
                    </Grid>
                </Grid>
            </Box>

            {/* Disconnect Calendar Dialog (Unused but kept for logic safety) */}
            <Dialog
                open={isDelete}
                PaperProps={{
                    sx: { borderRadius: '12px', p: 1 }
                }}
            >
                <Box sx={{ p: 2 }}>
                    <Typography sx={{ fontSize: "1.25rem", fontWeight: 600, color: "#101828", mb: 1.5 }}>
                        Disconnect Calendar?
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Kolabrya will no longer be able to sync with your meetings or send reminders. Are you sure you want to proceed?
                    </Typography>
                    <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
                        <Buttons
                            disabled={buttonLoading}
                            onClick={() => setIsDelete(false)}
                            sx={{ color: "#667085", textTransform: 'none' }}
                        >
                            Cancel
                        </Buttons>
                        <Buttons
                            onClick={deleteCalendar}
                            disabled={buttonLoading}
                            variant="contained"
                            sx={{
                                bgcolor: '#D92D20',
                                textTransform: 'none',
                                '&:hover': { bgcolor: '#B42318' }
                            }}
                        >
                            {buttonLoading ? <CircularProgress size={20} color="inherit" /> : "Disconnect"}
                        </Buttons>
                    </Box>
                </Box>
            </Dialog>
        </DashboardLayout>
    )
}

export default UserProfile;