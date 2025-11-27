import { Box, Button, Card, Typography } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import Checkbox from '@mui/material/Checkbox';
const Payment: React.FC = () => {
    return (
        <Box>
            <h2 className="settings_heading">Plan</h2>
            <div className="settings_line"></div>
            <Box sx={{ display: 'flex', justifyContent: "space-around", mt: 3 }}>

                <Card
                    sx={{
                        border: '2px solid transparent',
                        cursor: 'pointer',
                        width: '48%',
                        padding: 2,
                        borderRadius: '4px',
                        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
                        transition: 'box-shadow 0.3s ease-in-out',
                        '&:hover': {
                            boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
                        },
                    }}
                >

                    <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                        <Typography sx={{ fontSize: 22, fontWeight: 500, paddingBottom: 1 }}>
                            Basic
                        </Typography>
                        <Typography sx={{ fontSize: 16, fontWeight: 400, color: '#555' }}>
                            <CheckIcon />
                            Unlimited Transcription
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                        <Typography sx={{ width: "55%", fontSize: 16, fontWeight: 400, paddingTop: 1, lineHeight: 1.3, color: "#6B6C7E" }}>
                            Discover the possibilities of collaboration and state of the art meeting intelligence
                        </Typography>
                        <Typography sx={{ textAlign: "center", fontSize: 16, fontWeight: 600, paddingTop: 1, color: "#0B5FFF" }}>
                            See All Features
                        </Typography>
                    </Box>
                    <Typography sx={{ fontSize: 42, fontWeight: 500, paddingTop: 1 }}>
                        25 USD
                    </Typography>
                    <Typography sx={{ width: "55%", fontSize: 16, fontWeight: 400, paddingTop: 1, lineHeight: 1.3, color: "#6B6C7E" }}>
                        per month
                    </Typography>


                </Card>
                <Card
                    sx={{
                        border: '2px solid transparent',
                        cursor: 'pointer',
                        width: '48%',
                        padding: 2,
                        borderRadius: '4px',
                        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
                        transition: 'box-shadow 0.3s ease-in-out',
                        '&:hover': {
                            boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
                        },
                    }}
                >

                    <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                        <Typography sx={{ fontSize: 22, fontWeight: 500, paddingBottom: 1 }}>
                            Businesss
                        </Typography>
                        <Typography sx={{ fontSize: 16, fontWeight: 400, color: '#555' }}>
                            <CheckIcon />
                            Unlimited Transcription
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                        <Typography sx={{ width: "55%", fontSize: 16, fontWeight: 400, paddingTop: 1, lineHeight: 1.3, color: "#6B6C7E" }}>
                            Discover the possibilities of collaboration and state of the art meeting intelligence
                        </Typography>
                        <Typography sx={{ textAlign: "center", fontSize: 16, fontWeight: 600, paddingTop: 1, color: "#0B5FFF" }}>
                            See All Features
                        </Typography>
                    </Box>
                    <Typography sx={{ fontSize: 42, fontWeight: 500, paddingTop: 1 }}>
                        50 USD
                    </Typography>
                    <Typography sx={{ width: "55%", fontSize: 16, fontWeight: 400, paddingTop: 1, lineHeight: 1.3, color: "#6B6C7E" }}>
                        per month
                    </Typography>


                </Card>

            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 5 }}>
                <Box sx={{ ml: 2 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <Box sx={{ fontSize: "24px", fontWeight: 700 }}>
                            Your Payment Details </Box>
                        <Box>
                            <img
                                src='/images/stripe.png' // replace with the actual path to your image
                                alt='Stripe Image'
                                style={{ filter: 'brightness(10%)' }}
                            />
                        </Box>
                    </Box>
                    <Typography sx={{ fontSize: 18, fontWeight: 400, paddingTop: 1, color: "#6B6C7E" }}>
                        Please add your payment method below
                    </Typography>
                    <Box>
                        <Box sx={{ mt: '20px', mb: '5px', fontSize: "14px", fontWeight: 500 }}>
                            Card Holder
                        </Box>

                        <input placeholder='Zain' className='input' type="text" />
                    </Box>
                    <Box sx={{ display: "flex", gap: 7, mt: 2 }}>
                        <Box>
                            <Box sx={{ mt: '20px', mb: '5px', fontSize: "14px", fontWeight: 500 }}>
                                CVC
                            </Box>

                            <input placeholder='123' className='inputSecond' type="text" />
                        </Box>
                        <Box>
                            <Box sx={{ mt: '20px', mb: '5px', fontSize: "14px", fontWeight: 500 }}>
                                Expiry Date
                            </Box>

                            <input placeholder='MM/YY' className='inputSecond' type="text" />
                        </Box>
                    </Box>
                </Box>
                <Box>
                    <img
                        src='/images/banner.png'
                        alt='Banner Image'
                        style={{ width: '100%', height: 'auto', objectFit: 'cover' }}
                    />
                </Box>
            </Box>
            <Box sx={{ fontSize: "18px", fontWeight: 400, color: "#0F1826" }}>
                <Checkbox />
                I agree to the them terms and conditions for this product
            </Box>
        </Box>
    )
}
export default Payment;