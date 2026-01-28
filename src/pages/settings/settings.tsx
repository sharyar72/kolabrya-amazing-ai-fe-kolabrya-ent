import { Box } from '@mui/material';
import { DashboardLayout } from 'layout';
import { ReactNode, useState } from 'react';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import TextSnippetOutlinedIcon from '@mui/icons-material/TextSnippetOutlined';
import PaymentOutlinedIcon from '@mui/icons-material/PaymentOutlined';
import GppMaybeOutlinedIcon from '@mui/icons-material/GppMaybeOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import styles from './styles';
import { navigate } from '@reach/router';
import './styles.css';
import { GetMenuItems } from 'components/Menu-Items/menu-items';

type SettingsProps = {
      children: ReactNode
};

function Settings({ children }: SettingsProps) {

      const [activeTab, setActiveTab] = useState(0)

      const getStyling = (tab: number) => {
            const Class = activeTab === tab ? styles.active : {}
            return {
                  ...Class,
                  ...styles.item
            }
      }

      const redirect = (tab: number, route: string) => {
            navigate(`/settings/${route}`)
            setActiveTab(tab)
      }

      return (
            <DashboardLayout menuItems={GetMenuItems()}>
                  <Box sx={styles.container}>
                        <Box sx={styles.left}>
                              <Box sx={{mb:'40px'}} className='settings_heading'>Settings</Box>

                              <Box onClick={() => redirect(0, 'profile')} sx={getStyling(0)}>
                                    <AccountCircleOutlinedIcon />
                                    <Box sx={styles.itemText}>Profile</Box>
                              </Box>
{/* 
                              <Box onClick={() => redirect(1, 'plan')} sx={getStyling(1)}>
                                    <TextSnippetOutlinedIcon />
                                    <Box sx={styles.itemText}>Plan</Box>
                              </Box> */}

                              {/* <Box onClick={() => redirect(2, 'payment')} sx={getStyling(2)}>
                                    <PaymentOutlinedIcon />
                                    <Box sx={styles.itemText}>Payment</Box>
                              </Box> */}

                              {/* <Box onClick={() => redirect(3, 'security')} sx={getStyling(3)}>
                                    <GppMaybeOutlinedIcon />
                                    <Box sx={styles.itemText}>Security</Box>
                              </Box> */}

                              {/* <Box onClick={() => redirect(4, 'help')} sx={getStyling(4)}>
                                    <InfoOutlinedIcon />
                                    <Box sx={styles.itemText}>Help Center</Box>
                              </Box> */}

                              {/* <Box onClick={() => {}} sx={styles.logout}>
                                    <Box>Logout</Box>
                                    <InfoOutlinedIcon />
                              </Box> */}
                        </Box>

                        <Box sx={styles.right}>
                              {children}

                        </Box>
                  </Box>
            </DashboardLayout>
      )
}

export default Settings