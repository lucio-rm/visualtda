import React, { createContext, useContext, useState } from 'react';
import {
  activateInstructorSession,
  resetInstructorSession,
  verifyInstructorAccess
} from '../utils/cryptoAuth';
import { clearDecryptedCache } from '../utils/solutionCrypto';

export interface InstructorModeContextType {
  isInstructorMode: boolean;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  activateInstructorMode: () => void;
  deactivateInstructorMode: () => void;
  toggleInstructorMode: () => void;
  setInstructorMode: (enabled: boolean) => void;
}

const InstructorModeContext = createContext<InstructorModeContextType>({
  isInstructorMode: false,
  isAuthModalOpen: false,
  openAuthModal: () => {},
  closeAuthModal: () => {},
  activateInstructorMode: () => {},
  deactivateInstructorMode: () => {},
  toggleInstructorMode: () => {},
  setInstructorMode: () => {}
});

export const InstructorModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isInstructorMode, setIsInstructorModeState] = useState<boolean>(() => {
    // Remove any legacy persistent instructor flags from shared browsers
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('visual_tda_instructor_mode');
        localStorage.removeItem('visual_tda_instructor_auth_token');
        localStorage.removeItem('visual_tda_session_ik');
      }
    } catch {
      // ignore storage cleanup errors
    }
    return verifyInstructorAccess();
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  React.useEffect(() => {
    const handleClear = () => setIsInstructorModeState(false);
    window.addEventListener('visual-tda:data-cleared', handleClear);
    return () => window.removeEventListener('visual-tda:data-cleared', handleClear);
  }, []);

  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);

  const activateInstructorMode = () => {
    activateInstructorSession();
    setIsInstructorModeState(true);
    setIsAuthModalOpen(false);
  };

  const deactivateInstructorMode = () => {
    resetInstructorSession();
    clearDecryptedCache();
    setIsInstructorModeState(false);
  };

  const toggleInstructorMode = () => {
    if (isInstructorMode) {
      deactivateInstructorMode();
    } else {
      openAuthModal();
    }
  };

  const setInstructorMode = (enabled: boolean) => {
    if (enabled) {
      if (!verifyInstructorAccess()) {
        // Require explicit confirmation via Instructor Mode dialog
        openAuthModal();
        return;
      }
      setIsInstructorModeState(true);
    } else {
      deactivateInstructorMode();
    }
  };

  return (
    <InstructorModeContext.Provider
      value={{
        isInstructorMode,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        activateInstructorMode,
        deactivateInstructorMode,
        toggleInstructorMode,
        setInstructorMode
      }}
    >
      {children}
    </InstructorModeContext.Provider>
  );
};

export const useInstructorMode = () => useContext(InstructorModeContext);
