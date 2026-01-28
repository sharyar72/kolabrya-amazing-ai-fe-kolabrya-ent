import React, { useState, ChangeEvent, FormEvent, useEffect } from 'react';
import { Box, Typography, Radio, RadioGroup, FormControlLabel, FormControl, FormLabel, Button, TextField, IconButton, CircularProgress } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import axios from 'axios';
import { HttpService } from 'services/httpservice';
import { toast } from 'react-toastify';
import colors from 'styles/color';
// import TriangleSVG from '../../../'
interface TrainKolabryaInterface {
    sampleTranscript: any
}
interface CaseDetail {
    fileName: string;
    fileUuid: string;
}

interface SampleItem {
    sampleUuid: string,
    sampleDetails: CaseDetail[]
}

const TrainKolabrya: React.FC = () => {
    const [writingStyle, setWritingStyle] = useState<string>('');
    const [showAdditionalInfo, setShowAdditionalInfo] = useState<boolean>(false);
    const [textAreaInput, setTextAreaInput] = useState<string>('');
    const [sampleTranscript, setSampleTranscript] = useState<SampleItem[]>([]);
    const [fileInput, setFileInput] = useState<File | null>(null);
    const [fileName, setFileName] = useState('')
    const [isLoading, setIsLoading] = useState(false);
    const [isLoader, setIsLoader] = useState<boolean>(false);

    const fetchSample = async () => {
        setIsLoading(true);  // Start the loader
        try {
            const response = await HttpService.CoreApiGet('sample/get');
            const [sampleData = {}] = response?.data?.body || []; // Destructure and assign default value

            const {
                sampleUuid = "",
                sampleDetails = "",
                prompt = ""
            } = sampleData;

            setTextAreaInput(prompt);
        

            const transcriptObject = {
                sampleUuid,
                sampleDetails
            };

            // Set sample transcript if sampleData is not an empty object
            setSampleTranscript(Object.keys(sampleData).length ? [transcriptObject] : []);

        } catch (error) {
            console.error("Error fetching sample:", error);
            // Handle error if needed
        } finally {
            setIsLoading(false);  // Stop the loader
        }
    };

    useEffect(() => {

        fetchSample();

    }, []);
    const handleWritingStyleChange = (event: ChangeEvent<HTMLInputElement>): void => {
        const newWritingStyle = event.target.value;
        setWritingStyle(newWritingStyle);

        if (newWritingStyle === "default") {
          

            if (sampleTranscript?.length) {
                HttpService.CoreApiGet(`sample/delete-sample/${sampleTranscript[0]?.sampleUuid}`)
                    .then((success) => {
                        toast.success('Setting Updated Successfully');
                        fetchSample();
                        setFileName('');
                       
                    })
                    .catch((error: any) => {
                        console.error('Error submitting form:', error);
                        toast.error(error?.response?.data?.message || 'Something went wrong');
                    });
            }
        }

        setShowAdditionalInfo(newWritingStyle === 'sample');
    };


    const handleTextAreaChange = (event: ChangeEvent<HTMLInputElement>): void => {
        setTextAreaInput(event.target.value);
    };
   

    useEffect(() => {
       
        if (sampleTranscript?.length) {
           

            setFileName(sampleTranscript[0]?.sampleDetails[0]?.fileName)
            setShowAdditionalInfo(true); // Setting to true or false as required
        } else {
            setShowAdditionalInfo(false); // Ensuring it's explicitly set to false when necessary
        }
    }, [sampleTranscript]);

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
        if (event.target.files) {
            const file = event?.target?.files?.[0];
            if (file) {
                const allowedExtensions = ['pdf', 'docx', 'txt', 'pptx'];
                const extension = file.name.split('.').pop()?.toLowerCase();
                if (extension && allowedExtensions.includes(extension)) {
                    setFileInput(event.target.files[0]);
                    setFileName(file.name)
                } else {

                    toast.error('Please select a valid file. Allowed file types are: pdf, docx, txt, pptx,');

                    event.target.value = '';
                }
            }
        }
    };

    const handleRemoveFile = (): void => {
        setFileInput(null);
    };

    const handleSubmit = async (event: FormEvent): Promise<void> => {
        event.preventDefault();
        
        if (!textAreaInput && !fileInput) {
            toast.error("Please fill form");
        } else {
            setIsLoader(true); // show loader
            const formData = new FormData();
            formData.append('prompt', textAreaInput);
            if (fileInput) {
                formData.append('sample', fileInput);
            }
            if (sampleTranscript?.length) {
                formData.append("promptUuid", sampleTranscript[0]?.sampleUuid);
            }

            try {
                const success = await HttpService.CoreApiPost(`sample/create`, formData);
                setFileInput(null);
                setTextAreaInput("");
                toast.success('Your request submitted successfully');
              
                fetchSample();
            } catch (error: any) {
                console.error('Error submitting form:', error);
                toast.error(error?.response?.data?.message || 'Something went wrong');
            } finally {
                setIsLoader(false); // hide loader
            }
        }
    };
    return (
        <Box sx={{ backgroundColor: "#ffffff", paddingBottom: "20px", borderRadius: "10px" }}>
            <Box sx={{ backgroundColor: colors.secondary, padding: "10px", borderRadius: "10px 10px 0 0" }}>
                <Typography sx={{ fontSize: "24px", fontWeight: "700", color: "#ffffff" }}>
                    Train Kolabrya
                </Typography>
            </Box>

            <Typography sx={{ fontSize: "15px", paddingX: '20px', paddingTop: "20px", color: "#00000" }}>
                Train Kolabrya’s AI to respond and write in your style and tone
            </Typography>
            {isLoading ?
                <div className='flex justify-center'>
                    <CircularProgress size={100} />
                </div> :
                <Box
                    sx={{
                        backgroundColor: "#ffffff",
                        borderRadius: "10px",
                        border: "1px solid #ccc",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "20px auto",
                        maxWidth: "700px"
                    }}
                >
                    <form onSubmit={handleSubmit} className="flex flex-col w-[90%]">

                        <FormControl component="fieldset" sx={{ mt: 3, position: 'relative' }}>
                            <FormLabel style={{ color: "black", fontWeight: "800", marginBottom: '5px' }} component="legend">
                                What is your preferred writing style & tone?
                            </FormLabel>
                            <RadioGroup name="writingStyle" value={writingStyle} onChange={handleWritingStyleChange}>
                                <Box sx={{ position: 'relative', display: 'inline-block' }}>
                                    <FormControlLabel
                                        checked={!showAdditionalInfo}
                                        value="default"
                                        control={
                                            <Radio
                                                sx={{
                                                    '& .MuiSvgIcon-root': {
                                                        fontSize: 40, // Increase the size of the radio button circle
                                                    },
                                                }}
                                            />
                                        }
                                        label="Use Kolabrya’s default style"
                                        sx={{
                                            border: '1px solid #BBBBBB', // Add border around the first radio option
                                            borderRadius: '10px', // Optional: Add border radius for better aesthetics
                                            // padding: '2px', // Optional: Add some padding
                                            position: 'relative',
                                            width: "60%",
                                            zIndex: 1, // Ensure the tooltip stays above other elements,

                                        }}
                                    />
                                    <Box sx={{
                                        position: 'absolute',

                                        top: '60%',
                                        left: 'calc(60% + 8px)',
                                        transform: 'translateY(-50%)',
                                        width: '40%',
                                        display: 'flex'
                                    }}>


                                        <Box
                                            className="intelligence"
                                            component="img"
                                            //   sx={styles.image}
                                            src="/images/triangle.svg"

                                        />
                                        <Box
                                            sx={{
                                                // position: 'absolute',
                                                // top: '60%',
                                                // left: 'calc(60% + 8px)', // Position next to the radio option
                                                // transform: 'translateY(-50%)',
                                                // width: '40%',
                                                color: 'black',
                                                padding: '4px 8px',
                                                borderRadius: '4px',
                                                border: '1px solid #BBBBBB',
                                                fontSize: '12px',
                                                zIndex: 0 // Ensure the tooltip stays above other elements
                                            }}
                                        >
                                            Kolabrya’s default writing style uses the Chicago Manual of Style which includes neutral terms, clear attributions, active voice, paragraphs with topic sentences and simple language.
                                        </Box>
                                    </Box>
                                </Box>
                                <FormControlLabel
                                    sx={{ marginTop: -2, marginBottom: 2 }}
                                    value="sample"
                                    checked={showAdditionalInfo}
                                    control={
                                        <Radio
                                            sx={{
                                                '& .MuiSvgIcon-root': {
                                                    fontSize: 40, // Increase the size of the radio button circle

                                                },
                                            }}
                                        />
                                    }
                                    label="I’ll upload a writing style sample"
                                />
                            </RadioGroup>
                        </FormControl>

                        {showAdditionalInfo && (


                            <Box>
                                {/* <Box sx={{background:"#dcdcdc" , padding : 1 , borderRadius : "10px" }}>
                          <Typography >{}</Typography>
                          </Box> */}

                                <Box sx={{ mt: 3 }} className="flex flex-col items-center">
                                    <Button
                                        variant="contained"
                                        component="label"
                                        sx={{ mb: 2, backgroundColor: "#0090FF" }}
                                    >
                                        Upload Sample File
                                        <input
                                            type="file"
                                            hidden
                                            onChange={handleFileChange}
                                        />
                                    </Button>
                                    {fileName && (
                                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, background: "#F0F0F0", padding: 1, margin: 1, borderRadius: "6px" }}>
                                            <Typography sx={{ mr: 2 }}>{fileName}</Typography>
                                            <IconButton onClick={handleRemoveFile}>
                                                <CloseIcon />
                                            </IconButton>
                                        </Box>
                                    )}

                                    <Typography sx={{ fontWeight: "800", alignSelf: 'flex-start', marginBottom: '10px', fontSize: "14px" }} >
                                        Any additional Information Kolabrya can use to learn your writing style & tone?
                                    </Typography>
                                    <textarea
                                        // disabled={buttonDisable || continousText ? true : false}
                                        value={textAreaInput}
                                        onChange={(event: any) => handleTextAreaChange(event)}
                                        rows={6}
                                        className="w-full outline-none  rounded-md px-2 py-1 mt-1 border border-[#0090FF]"
                                        placeholder={`Example: I like to use bullet points and short, concise sentences. \n \nExample: I open all of my reports with “This report details the findings of an investigation conducted in response to”`}>
                                    </textarea>

                                    <Button
                                        disabled={(!textAreaInput && !fileInput) || isLoader }
                                        type="submit"
                                        variant="contained"
                                        sx={{ mt: 3, mb: '5%', borderRadius: 50, backgroundColor: "#0090FF", width: "35%", fontSize: "16px" }}
                                    >
                                        Save
                                    </Button>
                                </Box>
                            </Box>

                        )}
                    </form>
                </Box>
            }
        </Box>
    );
};

export default TrainKolabrya;
