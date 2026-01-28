import React, { useEffect, useState } from 'react';
import { Box, Button, Card, CardActions, CardContent, CircularProgress, Typography } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import { HttpService } from 'services/httpservice';
import { RoomData } from 'model/room.model';
const Plan: React.FC = () => {
    const [packages, setPackages] = useState<RoomData[] | null>(null);
    const [focusedCard, setFocusedCard] = useState<number | null>(null);
    const [stripeId, setStripeId] = useState<string | undefined>();
    const [cardFeatureVisibility, setCardFeatureVisibility] = useState<boolean[]>([]);  // Updated initialization
    const [loader, setLoader] = useState<boolean>(false);
    const handleCardClick = (index: number, priceId: string) => {
        setFocusedCard(index);
        setStripeId(priceId);
    };
    const upgradePackage = async (stripeId: string | undefined) => {
        try {
            setLoader(true);
            const response = await HttpService.CoreApiPost("payments/checkout", { priceId: stripeId, type: "payment" });
            const checkoutUrl = response?.data.body.url || '';
            window.location.href = checkoutUrl;
        } catch (error) {
            console.error("Error during payment checkout:", error);
        } finally {
            setLoader(false);
        }
    };
    useEffect(() => {
        setLoader(true);
        HttpService.CoreApiGet("payments/getProducts")
            .then(response => setPackages(response?.data.body || []))
            .catch(error => console.error("Error fetching packages:", error))
            .finally(() => setLoader(false));
    }, []);
    useEffect(() => {
        if (packages) {
            setCardFeatureVisibility(new Array(packages.length).fill(false));
        }
    }, [packages]);
    return (
        <Box>
            {loader ? (
                <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "50vh" }}>
                    <CircularProgress size="100px" />
                </Box>
            ) : (
                <Box>
                    <h2 className="settings_heading">Plan</h2>
                    <div className="settings_line"></div>
                    <Box sx={{ display: 'flex', justifyContent: "space-around", mt: 3 }}>
                        {packages?.map((element, index) => (
                            <Card
                                onClick={() => handleCardClick(index, element?.stripeId)}
                                sx={{
                                    padding: 1,
                                    border: focusedCard === index ? '2px solid #000' : '2px solid transparent',
                                    cursor: "pointer",
                                    width: '32%',
                                    display: 'flex',
                                    gap: "20px",
                                    justifyContent: "space-around",
                                    borderRadius: "4px"
                                }}
                                key={index}
                            >
                                <CardContent>
                                    <Typography sx={{ fontSize: 22, color: "#000000", fontWeight: 500 }}>
                                        {element?.plan?.toUpperCase()}
                                    </Typography>
                                    <Box>
                                        <Typography sx={{ fontSize: 14, mt: 1 }} color="text.secondary">
                                            {element?.description}
                                        </Typography>
                                    </Box>
                                    <Typography sx={{ fontSize: 42, fontWeight: 500, mt: 3 }} variant="body2">
                                        {`${element?.price} ${element?.currency}`}
                                    </Typography>
                                    <Typography sx={{ fontSize: 16, fontWeight: 500, color: "#77797D" }} variant="body2">
                                        per month
                                    </Typography>
                                    <Box key={index}>
                                        {!cardFeatureVisibility[index] ? (
                                            <Box>
                                                <Box sx={{ display: 'flex', gap: 1, fontSize: 16, color: 'black', mt: 1 }}>
                                                    <CheckIcon sx={{ width: '15px' }} />
                                                    <Typography sx={{ fontSize: '16px', fontWeight: 400 }}>
                                                        {element?.features[0]}
                                                    </Typography>
                                                </Box>
                                                <CardActions sx={{ justifyContent: 'center', fontSize: 14, fontWeight: 600 }}>
                                                    <Button
                                                        sx={{ color: "#0B5FFF", fontWeight: 600 }}
                                                        onClick={() => setCardFeatureVisibility([...cardFeatureVisibility.slice(0, index), true, ...cardFeatureVisibility.slice(index + 1)])}
                                                        size="small"
                                                    >
                                                        See All Features
                                                    </Button>
                                                </CardActions>
                                            </Box>
                                        ) : (
                                            <Box sx={{ marginTop: '10px' }}>
                                                {element?.features && element.features.length > 0 && (
                                                    <Box>
                                                        {element.features.map((points: string, featureIndex: number) => (
                                                            <Box key={featureIndex} sx={{ display: 'flex', gap: 1, fontSize: 16, color: 'black', mt: 1 }}>
                                                                <CheckIcon sx={{ width: '15px' }} />
                                                                <Typography sx={{ fontSize: '16px', fontWeight: 400 }}>{points}</Typography>
                                                            </Box>
                                                        ))}
                                                        <CardActions sx={{ justifyContent: 'center', fontSize: 14, fontWeight: 600 }}>
                                                            <Button
                                                                sx={{ color: "#0B5FFF", fontWeight: 600 }}
                                                                onClick={() => setCardFeatureVisibility([...cardFeatureVisibility.slice(0, index), false, ...cardFeatureVisibility.slice(index + 1)])}
                                                                size="small"
                                                            >
                                                                Hide Features
                                                            </Button>
                                                        </CardActions>
                                                    </Box>
                                                )}
                                            </Box>
                                        )}
                                    </Box>
                                </CardContent>
                            </Card>
                        ))}
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                        <Button className="btn-black" sx={{ mt: '40px', mb: "40px" }} onClick={() => upgradePackage(stripeId)}>Upgrade</Button>
                    </Box>
                </Box>
            )}
        </Box>
    );
};
export default Plan;
