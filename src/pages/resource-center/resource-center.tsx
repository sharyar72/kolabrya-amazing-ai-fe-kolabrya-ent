import { Box } from '@mui/material'
import DashboardLayoutCard from 'components/common/DashboardLayoutCard/dashboard-layout-cards'
import { GetMenuItems } from 'components/Menu-Items/menu-items'
import { DashboardLayout } from 'layout'
import React from 'react'

const ResourceCenter = () => {
  return (
    <DashboardLayout menuItems={GetMenuItems()}>
      <DashboardLayoutCard height={85} title='Resource Center'>
        <Box>
           
        </Box>
      </DashboardLayoutCard>
    </DashboardLayout>
  )
}

export default ResourceCenter
