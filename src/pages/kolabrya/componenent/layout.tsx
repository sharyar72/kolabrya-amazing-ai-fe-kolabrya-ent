// ./componenent/Layout.tsx
import React, { ReactNode } from 'react';
import { Sidebar } from './Sidebar'; // Assumes Sidebar.tsx is in the same ./componenent/ directory
import { NavBar } from './nav-bar';   // Assumes nav-bar.tsx is in the same ./componenent/ directory
import { Footer } from './footer';     // Assumes footer.tsx is in the same ./componenent/ directory
import { SidebarProvider } from './SidebarContext'; // Assumes SidebarContext.tsx is in the same ./componenent/ directory

type SidebarContextProps = {
  // legalAssistantSelectionTexting: (value: string) => void;
  lawOption?: any;
  responseType?: string;
  changingResponseType: (value: string) => void;
  onUpgradeRequired: () => void;
  availableSoon: () => void;
  onClearChat: () => void; // Or () => Promise<void> if async
  isClearing?: boolean;
  open?: boolean;
  openPopup?: (value: boolean) => void;
  loader?: boolean;
  deleteThread?: () => void; // Or () => Promise<void> if async
};

type LayoutComponentProps = {
  children: ReactNode;
  sidebarProps?: Partial<SidebarContextProps>; // <== Mark as Partial + Optional
};

export const Layout: React.FC<LayoutComponentProps> = ({
  children,
  sidebarProps = {}, // default to empty object
}) => {
  const contextValueForProvider = {
    ...sidebarProps,

    isClearing: sidebarProps?.isClearing ?? false,
    open: sidebarProps?.open ?? false,
    loader: sidebarProps?.loader ?? false,

    openPopup: sidebarProps?.openPopup ?? (() => {}),
    deleteThread: sidebarProps?.deleteThread ?? (() => {}),
    changingResponseType: sidebarProps?.changingResponseType ?? (() => {}),
    onUpgradeRequired: sidebarProps?.onUpgradeRequired ?? (() => {}),
    availableSoon: sidebarProps?.availableSoon ?? (() => {}),
    onClearChat: sidebarProps?.onClearChat ?? (() => {}),
  };

  return (
    <div className="flex h-screen font-ibm overflow-hidden bg-gradient-to-br from-[#0f172a] to-[#1e293b]">
      <SidebarProvider value={contextValueForProvider}>
        <Sidebar />
      </SidebarProvider>

      <div className="flex flex-col flex-1 overflow-hidden">
        <NavBar />
        {children}
        {/* <Footer /> */}
      </div>
    </div>
  );
};
