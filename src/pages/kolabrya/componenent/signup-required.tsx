import { Close } from "@mui/icons-material";
import { useNavigate } from "@reach/router";
import routes from "router/routes";
export interface SignupPopupProps {
  show: boolean;
  onClose: () => void;
}

export const SignupPopup: React.FC<SignupPopupProps> = ({ show = false, onClose }) => {
  const navigate = useNavigate();
  if (!show) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md relative mt-64">
        {/* Close button */}
       <div className="flex justify-between items-start">
       

        {/* Logo */}
        <img
          src="./images/kolabryaLogo.png" // Replace with your actual logo path
          alt="Kolabrya Logo"
          className="h-8 "
        />
        <button
          onClick={onClose}
          className=" text-gray-500 hover:text-gray-700 text-xl"
          aria-label="Close"
        >
          <Close fontSize="medium"/>
        </button>
       </div>

        {/* Headline */}
        <h2 className="text-2xl text-slate-800 font-semibold text-center mb-4">
          Sign in to continue
        </h2>

        {/* Subtext */}
        <p className="text-center text-gray-800 mb-6 text-base">
          Get a free month of <span className="font-serif italic">Kolabrya</span> — just register your email.
        </p>

        {/* Sign In Button */}
        <button
          onClick={() => navigate(routes?.loginWithParam?.replace(":userType" , "law"))}
          className="bg-blue-200 text-black w-full py-3 rounded-lg font-medium text-lg mb-3 hover:bg-blue-300 transition-colors"
        >
          Sign In
        </button>

        {/* Sign Up Button */}
        <button
          onClick={() => navigate(routes?.signUp?.replace(":userType", "law"))}
          className="bg-black text-white w-full py-3 rounded-lg font-medium text-lg hover:bg-gray-900 transition-colors"
        >
          Sign up for free
        </button>
      </div>
    </div>
  );
}
