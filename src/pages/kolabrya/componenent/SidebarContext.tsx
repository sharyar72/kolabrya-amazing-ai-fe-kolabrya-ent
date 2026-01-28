import React, { createContext, useContext, ReactNode } from 'react';

// Sidebar ko jo props chahiye, unka type define karein
interface SidebarContextType {
  // legalAssistantSelectionTexting: (value: string) => void;
  lawOption?: any;
  responseType?: string;
  changingResponseType: (value: string) => void; // Made non-optional as it's crucial
  onUpgradeRequired: () => void; // Made non-optional
  availableSoon: () => void; // Made non-optional
  onClearChat: () => void; // Renamed for clarity from what MultiLLM provides (clearChatData or deleteThread)
  isClearing?: boolean;
  open: boolean;
  openPopup: (value: boolean) => void;
  loader: boolean;
  deleteThread: () => void;
}

// Context create karein
const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

// Provider component
interface SidebarProviderProps {
  children: ReactNode;
  value: SidebarContextType; // Explicitly pass the value object
}

export const SidebarProvider: React.FC<SidebarProviderProps> = ({ children, value }) => {
  return (
    <SidebarContext.Provider value={value}>
      {children}
    </SidebarContext.Provider>
  );
};

// Custom hook context ko istemal karne ke liye
export const useSidebar = (): SidebarContextType => {
  const context = useContext(SidebarContext);
  if (context === undefined) {
    throw new Error('useSidebar must be used within a SidebarProvider');
  }
  return context;
};