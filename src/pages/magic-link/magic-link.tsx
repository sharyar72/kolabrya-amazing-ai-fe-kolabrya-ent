import { useNavigate, useParams } from "@reach/router";
import routes from "router/routes";
import { useEffect, useState } from "react";
import { AuthService } from "services/authservice";
import { toast } from "react-toastify";

const MagicLinkSent = () => {
  const { email } = useParams();
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes = 300 seconds
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    if (timeLeft <= 0) {
      setExpired(true);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);

    return () => clearInterval(timer); // cleanup
  }, [timeLeft]);

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };
  const resend = async ()=>{
     try {
      const { data } = await AuthService.insuranceTrialSignUp(email);
      setExpired(false);
      setTimeLeft(300);
      //  navigate(routes?.magicLinkSent?.replace(":email", email));
     
    } catch (error : any) {
      toast.error(error?.response?.data?.body?.message ||  'Error signing up for trial insurance.');

    }
  }
  return (
    <div className="min-h-screen flex justify-center items-center p-4">
      {/* Card Container */}
      <div className="bg-white shadow-lg rounded-lg p-8 max-w-md w-full text-center">
        {/* Logo */}
        <img
          src="/images/kolabryaLogo.png"
          alt="Logo"
          className="h-20 w-20 mb-6 mx-auto"
        />

        {/* Message */}
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Magic Link Sent!
        </h1>

        <p className="text-gray-600 mb-4">
          We've sent a magic link to your email.
          <br />

          Please also check your <span className="font-semibold">Spam</span> or <span className="font-semibold">Junk</span> folder if you don't see it in your inbox. 
          <br />

          {!expired ? (
            <p className="mt-2 font-semibold">Link will expire in: {formatTime(timeLeft)}</p>
          ) : (
            <>
            <p style={{ color: "red" }}>⚠️ Link has expired.</p>
            <button onClick={resend} className="bg-blue-950 p-2 rounded-md mt-3 hover:bg-blue-950 text-white font-bold ">Resend</button>
            </>
          )}

        </p>

        {/* Email Display */}
        <div className="bg-gray-100 text-gray-800 px-4 py-2 rounded-md font-medium mb-6 break-words">
          {email || "your-email@example.com"}
        </div>

        {/* Button */}
        {/* <button
          // onClick={() => navigate(routes.magicLinkSentWithId)}

          className="bg-[#0074b7] hover:bg-[#005f93] text-white px-6 py-3 rounded-md font-medium transition"
        >
          Open Inbox
        </button> */}

        {/* Note */}
    
      </div>
    </div>
  );
};

export default MagicLinkSent;
