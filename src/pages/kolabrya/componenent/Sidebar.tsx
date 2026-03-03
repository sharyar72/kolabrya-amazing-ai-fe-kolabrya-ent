import React, { useEffect, useState } from 'react';
import { routes } from '../route';
import { useLocation, useNavigate } from '@reach/router';
import DeleteConfirmationModal from 'components/common/DeleteConfirmationModal';
import CommonModal from 'components/common/Modal/common-modal';
import { HttpService } from 'services/httpservice';
import { toast } from 'react-toastify';
import { useKolabryaProcess } from '../useKolabryaProcess';
import { FaRegEdit } from 'react-icons/fa';
import colors from 'styles/color';
import { FiSliders } from 'react-icons/fi';
import { set } from 'react-hook-form';
import { Button, Divider, Tooltip } from '@mui/material';
import LegalAIAssistant from './jurdistation-law';
import NewMatterPopup from './new-matter';
import { clearAllJurisdictionData } from 'store/slices/jurdistion_law';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';

// SidebarContext se custom hook import karein
import { useSidebar } from './SidebarContext'; // Path check karein (../)
import { UserService } from 'services/userservice';
import { SignupPopup } from './signup-required';

// SidebarProps type ki ab zaroorat nahi
// type SidebarProps = { ... }

export const Sidebar = () => {
  // Context se values consume karein
  const {
    // legalAssistantSelectionTexting,
    lawOption,
    responseType,
    changingResponseType,
    onUpgradeRequired, // Abhi direct use nahi ho raha is component mein, par context mein hai
    availableSoon,
    onClearChat, // Yeh ab deleteThread ke through handle hoga
    isClearing,
    open,
    openPopup,
    loader,
    deleteThread // Context se
  } = useSidebar();

  const { logo } = useAppSelector((state) => state.userReducer.value);
  const navigate = useNavigate();
  // const [loader, setLoader] = useState(false)
  const token = UserService.GetAccessToken()
  const [showPopup, setShowPopup] = useState(false);
  const { fetchFinalKolabryaData, clearChatData } = useKolabryaProcess()
  const location = useLocation();
  // const [open, setOpen] = useState(false)
  const handleNavigation = (route: typeof routes[0]) => {
    if (route.id === 'multi-llm') {
      navigate(route.path);
    } else if (route?.id === "audio-transcription" && token) {
      navigate(route.path);
    }
    else {
      setShowPopup(true)
    }
  };
  // responseType initialization ab MultiLLM mein ho raha hai
  // Yeh useEffect ab sirf initial call karega agar context function null check ke saath hai
  useEffect(() => {
    // MultiLLM ab localStorage se initialize karta hai.
    // Sidebar sirf context ke 'changingResponseType' ko call karega.
    // Agar 'responseType' context se undefined aata hai (initial render pe), to default set karne ki koshish kar sakte hain.
    // Lekin behtar hai ki MultiLLM hamesha valid value provide kare.
    const savedResponseType = localStorage.getItem('responseType');
    if (savedResponseType) {
      changingResponseType && changingResponseType(savedResponseType);
    }
    else {
      changingResponseType && changingResponseType('best')
      localStorage.setItem('responseType', 'best');

    }
  }, []);
  const dispatch = useAppDispatch();

  const handleResponseTypeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    changingResponseType && changingResponseType(newValue);

  };
  return (
    <div className="w-60 bg-slate-700 text-white h-screen overflow-y-auto  border-r border-gray-200">
      <div className='mb-4 px-3 py-2 flex justify-between items-center'>
        <div className=" ">
          <img
            src={logo ? logo : "/images/logo.png"}
            alt="Kolabrya AI"
            className="h-14 w-14"
          />
        </div>
        {/* <Tooltip title='Start new matters'> */}
        <div>
          <Button size='small' sx={{ "&:hover": { backgroundColor: 'transparent', textDecoration: 'underline', color: "white" } }}
            className="flex items-center text-sm !text-white hover:text-white hover:underline transition-colors"
            onClick={() => openPopup(true)} disabled={isClearing} >Start New Matter</Button>
        </div>
        {/* </Tooltip> */}
      </div>

      <nav className="px-3 py-2">
        {routes.map((route) => {
          const Icon = route.icon;


          const isActive = location.pathname === route.path;

          return (
            <button
              key={route.id}
              onClick={() => handleNavigation(route)}
              className={`
      w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left font-ibm
      ${isActive ? 'bg-white text-slate-700' : 'text-white'}
      ${route.id === 'case-library' ? 'border border-red-500' : ''}
    `}
            >
              <Icon className="h-5 w-5" />
              <span className="text-sm font-medium">{route.name}</span>
            </button>
          );
        })}
      </nav>
      {open ? <NewMatterPopup onClose={() => openPopup(false)} loading={loader} confirmFunction={deleteThread} /> : null}
      {/* <Divider className='m-1 bg-gray-100' /> */}
      {/* Options Section - Positioned after navigation items */}
      {/* <div className=" px-3 py-2">
          <div className="flex items-center gap-3 mb-3 ">
            <FiSliders className="h-5 w-5 text-gray-700" />
            <span className="text-sm font-medium text-gray-700">Options</span>
          </div>

          <div className="">
            <p className="text-sm text-gray-600 mb-2">Show responses:</p>
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="responseType"
                  value="best"
                  checked={responseType === 'best'}
                  onChange={handleResponseTypeChange}
                  className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Top-Ranked Response</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="responseType"
                  value="all"
                  checked={responseType === 'all'}
                  onChange={handleResponseTypeChange}
                  className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">All Model Responses</span>
              </label>
            </div>
          </div>

        </div> */}
      <Divider className='m-1 bg-gray-100' />
      <LegalAIAssistant lawOption={lawOption} />
      {showPopup && (
        <SignupPopup show={showPopup} onClose={() => {

          setShowPopup(false);
        }} />
      )}

      <div className="flex-grow"></div>
    </div>
  );
};