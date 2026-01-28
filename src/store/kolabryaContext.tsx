// context/KolabryaContext.tsx
import React, { createContext, useContext, useState } from 'react';

interface KolabryaContextProps {
  limit: boolean;
  setLimit: React.Dispatch<React.SetStateAction<boolean>>;
  showPopup: boolean;
  setShowPopup: React.Dispatch<React.SetStateAction<boolean>>;
}

const KolabryaContext = createContext<KolabryaContextProps | undefined>(undefined);

export const KolabryaProvider = ({ children }: { children: React.ReactNode }) => {
  const [limit, setLimit] = useState(false);
  const [showPopup, setShowPopup] = useState(false);

  return (
    <KolabryaContext.Provider value={{ limit, setLimit, showPopup, setShowPopup }}>
      {children}
    </KolabryaContext.Provider>
  );
};

export const useLimitContext = () => {
  const context = useContext(KolabryaContext);
  if (!context) {
    throw new Error('useLimitContext must be used within a KolabryaProvider');
  }
  return context;
};
