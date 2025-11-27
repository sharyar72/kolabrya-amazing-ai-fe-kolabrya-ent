import { useEffect, useState } from "react";
import { Theme, useTheme } from "@mui/material/styles";
import OutlinedInput from "@mui/material/OutlinedInput";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CircleIcon from '@mui/icons-material/Circle';
import { Box, Typography, Tooltip } from "@mui/material";
import Done from "@mui/icons-material/Done";
import moment from 'moment';


const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
    PaperProps: {
        style: {
            maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
            width: 250,
        },
    },
};

export default function Dropdown(props: any) {
    const { fetchSelectRoomData } = props
    const [allData, setAllData] = useState([])
    useEffect(() => {
        if (props.data) {
            let data: any = Object.values(props?.data)?.flat()
            setAllData(data);
        }
    }, [props])

    const [titleName, setTitleName] = useState<any | null>({});
    const handleChange = (event: SelectChangeEvent<typeof titleName>) => {
        let res: any = allData.find((ad: any) => ad?.botId == event.target.value)
        setTitleName(event.target.value as string);
        fetchSelectRoomData(res.botId)
    };

    return <div>
        <FormControl sx={{ m: 2, width: 300, mt: 3 }}>
            <Select
                displayEmpty
                value={titleName?.title}
                onChange={handleChange}
                input={<OutlinedInput />}
                renderValue={(selected) => {
                    let res: any = allData.find((ad: any) => ad?.botId == selected)
                    if (res?.title === null) {
                        return <span className="text-basic font-semibold">No Title</span>;
                    } else if (!selected) {
                        return <span className="text-basic font-semibold">View past meeting Action Items</span>;
                    }
                    //return res?.title && res?.title.length > 40 ? `${res?.title.substring(0, 35)}...` : res?.title
                    return res?.title;

                }}
                sx={{
                    boxShadow: 'none',
                    '.MuiOutlinedInput-notchedOutline': { border: "0 !important" }
                }}
                MenuProps={MenuProps}
                inputProps={{ "aria-label": "Without label" }}

            >
                {allData.map((data: any, index: any) => (
                    <MenuItem
                        key={index}
                        value={data?.botId}
                    >
                        <div>
                            <div className="parent-icon-and-date">
                                <Tooltip title={
                                    <div>
                                        {data?.title}
                                        <span >
                                            {moment(data?.createdAt).format("MMM D, YYYY")}
                                        </span>
                                        <CircleIcon className="circlesize" />
                                        {moment(data?.createdAt).format("hh:mm A")} EST
                                    </div>
                                }>
                                   <div>
                                   <div>
                                        <Box
                                        >
                                            <Typography sx={{
                                                fontSize: "14px",
                                                fontWeight: 700,
                                                cursor: "pointer",
                                                "&:hover": {
                                                    color: "#0b5fff",
                                                },
                                            }}>
                                                {data?.title && data?.title.length > 30
                                                    ? `${data?.title.substring(0, 25)}...`
                                                    : data?.title || "No Title"}
                                            </Typography>
                                        </Box>
                                    </div>
                                    <div className="icon-and-date">
                                        <CalendarMonthIcon className="calendericon selectmaterial" sx={{ color: "#0b5fff" }} fontSize="small" />
                                        {/* Format the date using moment */}
                                        <span className="selectmaterial">
                                            {moment(data?.createdAt).format("MMM D, YYYY")}
                                            <CircleIcon className="circlesize" />
                                            {moment(data?.createdAt).format("hh:mm A")} ...
                                        </span>
                                    </div>
                                   </div>
                                </Tooltip>
                                <div className="done-icon">
                                    {titleName == data?.botId && <Done />}
                                </div>
                            </div>
                        </div>
                    </MenuItem>
                ))}
            </Select>
        </FormControl>
    </div>
}