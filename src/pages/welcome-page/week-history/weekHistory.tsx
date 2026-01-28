import { Box, Tooltip, Typography } from "@mui/material"
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { RoomService } from "services/roomservice";
import { NetworkError, NetworkResponse } from "types/network.types";

const WeekHistory = () => {
    const [keyData, setKeyData] = useState<string[]>([]);
    const [meetingData, setMeetingData] = useState<any>([]);
    const mutation = useMutation({
        mutationFn: () => RoomService.meetingHistory(),
        onSuccess: ({ data }: NetworkResponse) => {
            const keys = Object.keys(data.body);
          
            setMeetingData(data.body)
            setKeyData(keys?.slice(0, 5) || []);
        },
        onError: ({ response }: NetworkError) => {
        
        },
    });

    useEffect(() => {
        mutation.mutate();
    }, []);


    const getActionItems = (task: any): any => {
        try {
            var extractedDetails: any = [];
            var tasksRegex = /<h2>Tasks coming out of meeting<\/h2>(.*?)<\/ul>/s;
            var tasksMatch = task.match(tasksRegex);
            if (tasksMatch && tasksMatch[1]) {
                var ulContent = tasksMatch[1];
                var liRegex = /<li>(?:'([^']*)'|([^']*?))\s*:\s*(.*?)<\/li>/g;
                var liMatches = ulContent.matchAll(liRegex);
                for (const match of liMatches) {
                    var [, nameWithQuotes, nameWithoutQuotes, details] = match;
                    var name = nameWithQuotes || nameWithoutQuotes || "";
                    extractedDetails.push({ name: name.trim(), details: details.trim() });
                }
            }

            // Display the extracted details
           
            return extractedDetails
        } catch (error) {
        


        }
    }
    return (
        <Box sx={{ backgroundColor: "#ffffff", borderRadius: "10px", mt: "10px", padding: "20px", height: "60vh", overflowY: "auto" }}>
            <p className="text-[24px] font-bold">A Week in Review</p>
            <div className="grid grid-cols-4 w-full text-[#90A3BF] p-5 mt-2 rounded-md gap-2">
                <p className="font-semibold">Date</p>
                <p className="font-semibold ">Title</p>
                <p className="font-semibold col-span-2"  >Action Items</p>
            </div>
            {keyData?.map((date: any, index: number) => {

                return (
                    <Box className="w-full" key={index}>
                        {meetingData[date].map((meeting: any, i: number) => {
                            const actionItemArray = getActionItems(meeting?.finalSummary)
                            return (
                                <div className="grid grid-cols-4 w-full   bg-[#AFC4E41A] p-5 mt-2 rounded-md gap-2" key={i}>
                                    <p className="text-sm fo">{date}</p>
                                    <Tooltip title={
                                        <div>
                                            {meeting?.title || "No Title"}

                                        </div>
                                    }>
                                        <div>
                                            <div>
                                                <Box
                                                >
                                                    <Typography sx={{
                                                        fontSize: "14px",
                                                        color: "#000",

                                                        // fontWeight: 700,
                                                        cursor: "pointer",
                                                        "&:hover": {
                                                            color: "#000",
                                                        },
                                                    }}>
                                                        {meeting?.title && meeting?.title.length > 30
                                                            ? `${meeting?.title.substring(0, 30)}...`
                                                            : meeting?.title || "No Title"}
                                                    </Typography>
                                                </Box>
                                            </div>

                                        </div>
                                    </Tooltip>
                                    <p className="text-sm col-span-2">
                                        {actionItemArray?.length
                                            ? (
                                                <Tooltip title={
                                                    <div>
                                                        {actionItemArray.map((e: any, index: number) => (
                                                            <div key={index}>{e?.name}:{e?.details}</div>
                                                        ))}
                                                    </div>
                                                }>
                                                    <Box>
                                                        <Typography
                                                            sx={{
                                                                fontSize: "14px",
                                                                // color: "#2131FF",
                                                                cursor: "pointer",
                                                                "&:hover": {
                                                                    // color: "#2131FF",
                                                                },
                                                            }}
                                                        >
                                                            {`${actionItemArray[0].name}: ${actionItemArray[0].details}...`}
                                                        </Typography>
                                                    </Box>
                                                </Tooltip>
                                            )
                                            : "No Task Found"}
                                    </p>



                                    <p />


                                </div>
                            )
                        })}
                    </Box>
                )
            })}
        </Box>
    )
}
export default WeekHistory;