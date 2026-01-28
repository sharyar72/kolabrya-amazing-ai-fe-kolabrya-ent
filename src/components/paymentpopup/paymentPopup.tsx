import React, { useEffect, useState } from 'react';
import { Box, Button, Card, Typography } from '@mui/material';
import { styled, Theme } from '@mui/system';
import Switch, { SwitchProps } from '@mui/material/Switch';
import styles from './style';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CheckIcon from '@mui/icons-material/Check';
import { HttpService } from 'services/httpservice';
import { Axios, AxiosResponse } from 'axios';
import { ApiResponse, RoomData } from 'model/room.model';
import { point } from '@excalidraw/excalidraw/types/ga';

const withTheme = <T,>(callback: (theme: Theme) => T) => (props: { theme: Theme }) =>
    callback(props.theme);

const createTransition = (theme: Theme) =>
    (theme as any).transitions.create(['background-color'], { duration: 500 });

const IOSSwitch = styled((props: SwitchProps) => (
    <Switch focusVisibleClassName="Mui-focusVisible" disableRipple {...props} />
))(
    withTheme(theme => ({
        width: 40,
        height: 20,
        padding: 0,
        '& .MuiSwitch-switchBase': {
            padding: 0,
            margin: 2,
            transitionDuration: '400ms',
            '&.Mui-checked': {
                transform: 'translateX(19px)',
                color: '#fff',
                '& + .MuiSwitch-track': {
                    backgroundColor: theme.palette.mode === 'dark' ? '#0F1826' : '#0F1826',
                    opacity: 1,
                    border: 0,
                },
                '&.Mui-disabled + .MuiSwitch-track': {
                    opacity: 0.5,
                },
            },
            '&.Mui-focusVisible .MuiSwitch-thumb': {
                color: '#33cf4d',
                border: '6px solid #fff',
            },
            '&.Mui-disabled .MuiSwitch-thumb': {
                color:
                    theme.palette.mode === 'light'
                        ? theme.palette.grey[100]
                        : theme.palette.grey[600],
            },
            '&.Mui-disabled + .MuiSwitch-track': {
                opacity: theme.palette.mode === 'light' ? 0.7 : 0.3,
            },
        },
        '& .MuiSwitch-thumb': {
            boxSizing: 'border-box',
            width: 16,
            height: 16,
        },
        '& .MuiSwitch-track': {
            borderRadius: 26 / 2,
            backgroundColor: theme.palette.mode === 'light' ? '#0F1826' : '#0F1826',
            opacity: 1,
            transition: createTransition(theme),
        },
    }))
);
type PaymentProps = {
    onClose: () => void;
};
const PaymentPopup: React.FC<PaymentProps> = ({ onClose }) => {
    const [packages, setPackages] = useState<RoomData[] | null>(null);
    const [focusedCard, setFocusedCard] = useState(null);
    const [stripeId, setStripeId] = useState();

    const handleCardClick = (index: any, priceId: any) => {
        setFocusedCard(index);
        setStripeId(priceId)

    };

    const upgradePackage = async (stripeId: any) => {
    

        try {
            const response = await HttpService.CoreApiPost("payments/checkout", {
                priceId: stripeId,
                type: "payment",
            });
            const checkoutUrl = response?.data.body.url || '';
            window.location.href = checkoutUrl;
        } catch (error) {
            console.error("Error during payment checkout:", error);
        }
    };

   


    useEffect(() => {
        HttpService.CoreApiGet("payments/getProducts")
            .then(response => setPackages(response?.data.body || []))
            .catch(error => console.error("Error fetching packages:", error));
    }, []);

    return (
      
            <Box sx={styles.wrapper}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Box sx={styles.heading}>Upgrade to access the tool</Box>
                    <Box onClick={() => onClose()}><img src='/images/close.png' /></Box>
                </Box>
                {/* <Box sx={{ display: 'flex', alignItems: 'center', mt: 3, gap: 2 }}>
                    <Typography sx={{ fontSize: "18px", color: "#0F1826", fontWeight: 500 }}>Monthly</Typography>
                    <IOSSwitch />
                    <Typography sx={{ fontSize: "18px", color: "#0F1826", fontWeight: 500 }}>Yearly <span className='text-[#00B812] font-normal  '>(save 20%)</span></Typography>
                </Box> */}
                <Box sx={{ display: 'flex' , alignItems: 'stretch', justifyContent: 'space-between', gap: 2, mt: 3,
                '@media (max-width: 600px)': {
                    flexWrap: 'wrap',  
                  },
            }}>
                    {packages && packages?.map((element, index) => (
                        <Card onClick={() => handleCardClick(index, element?.stripeId)} sx={{
                            width : "33%" , 
                            padding: 1,
                            border: focusedCard === index && index !== 0 ? '2px solid #000' : '2px solid transparent',
                            cursor: index === 0 ? "not-allowed" : "pointer"
                        }} key={index}>
                            <CardContent>
                                <Typography sx={{ fontSize: 22, color: "#000000", fontWeight: 500 }}>
                                    {element?.plan?.toLocaleUpperCase()}
                                </Typography>
                                <Box sx={{ height: "30px" }}>
                                    <Typography sx={{ fontSize: 14, mt: 1 }} color="text.secondary">
                                        {element?.description}
                                    </Typography>
                                </Box>
                                <Typography sx={{ fontSize: 22 , fontWeight: 500, mt: 3 }} variant="body2">
                                    {element?.price} {element?.currency}
                                </Typography>
                                {/* <Typography sx={{ fontSize: 14 }} color="text.secondary">
                                    per month
                                </Typography> */}
                                <Box sx={{ marginTop: "10px" }}>
                                    {element && element.features && element.features.length > 0 && (
                                        <div>
                                            {element.features.map((points: string, index: any) => (
                                                <Box key={index} sx={{ display: 'flex', gap: 1, fontSize: 16, color: "black", mt: 1 }}>
                                                    <CheckIcon sx={{ width: "15px" }} />
                                                    <Typography sx={{fontSize : "16px" , fontWeight : 400}}>
                                                        {points}
                                                    </Typography>
                                                </Box>
                                            ))}
                                        </div>
                                    )}
                                </Box>             
                                 </CardContent>
                            {/* <CardActions sx={{ justifyContent: 'center', fontSize: 14, fontWeight: 600 }}>
                                <Button size="small">See All Features</Button>
                            </CardActions> */}
                        </Card>
                    ))}
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' , marginBottom : "20px" }}>
                    <Button sx={{ bgcolor: 'black', color: 'white', borderRadius: 5, paddingX: 3, mt: 2 }} onClick={() => upgradePackage(stripeId)}>Upgrade</Button>
                </Box>
            </Box>
       
    );
};

export default PaymentPopup;
