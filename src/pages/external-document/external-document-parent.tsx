import { GetMenuItems } from 'components/Menu-Items/menu-items'
import { DashboardLayout } from 'layout'
import React from 'react'
import ExternalDocument from './external-document'

const ExternalDocumentExternal = () => {
  return (
    <>
      <DashboardLayout menuItems={GetMenuItems()}>
        <ExternalDocument/>
      </DashboardLayout>
      
    </>
  )
}

export default ExternalDocumentExternal
