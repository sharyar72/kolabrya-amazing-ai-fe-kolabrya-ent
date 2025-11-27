import { navigate, useParams } from "@reach/router";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import routes from "router/routes";
import { AuthService } from "services/authservice";
import { UserService } from "services/userservice";
import { updatedUserData } from "store/slices/user-slice";
import { useAppDispatch } from "store/store-hooks";

const EmailVerified = () => {
  const [countdown, setCountdown] = useState(5);
  const { firstId, secondId, thirdId } = useParams();
  const dispatch = useAppDispatch();
  const [status, setStatus] = useState<'pending' | 'success' | 'failed'>('pending');

 const verifiedUser = async () => {
  try {
    // 1. Get token and user data from the API
    const { data } = await AuthService.getInsuranceTrialLink(firstId, secondId, thirdId);

    // Check if data.body exists and is not empty
    if (!data?.body || Object.keys(data.body).length === 0) {
      toast.error("No record found.");
      setStatus('failed');
      return;
    }

    // 2. Mark UI as success so React can render the countdown
    setStatus('success');

    // 3. After a 5-second delay, update the state and redirect
    setTimeout(() => {
      // Save the token and update the global state
      UserService.SaveAccessToken(data.body.token);
      dispatch(updatedUserData({
        initials: data.body.email?.slice(0, 2),
        email: data.body.email,
        subscription: Boolean(data.body.subscription),
        subscriptionType: data.body.subscriptionType,
        refreshToken: data.body.refreshToken,
        refreshTokenExpiry: data.body.refreshTokenExpiry,
        tokenExpiry: data.body.tokenExpiry,
        caseUuid: secondId
      }));

      // Navigate to the new route
      navigate(routes.magicInsuranceSummary);
    }, 5000);

  } catch (error: any) {
    console.error("❌ Verification failed:", error);
    toast.error(error?.response?.data?.body?.message || "Verification failed.");
    setStatus('failed');
  }
};

  // ✅ Trigger verification once when component mounts with params
  useEffect(() => {
    if (firstId && secondId && thirdId) {
      verifiedUser();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firstId, secondId, thirdId]);

  // ✅ Handles the countdown timer
  useEffect(() => {
    // Only run the timer if verification was a success
    if (status === 'success') {
      // If countdown is over, do nothing.
      if (countdown <= 0) {
        return;
      }

      // Set up an interval to decrease the countdown every second
      const intervalId = setInterval(() => {
        setCountdown((prevCountdown) => prevCountdown - 1);
      }, 1000);

      // Clean up the interval when the component unmounts or status changes
      return () => clearInterval(intervalId);
    }
  }, [status, countdown]); // Dependencies for the effect

  const headingText =
    status === 'success'
      ? 'Email Verified!'
      : status === 'pending'
        ? 'Verifying Your Email...'
        : 'Verification Failed';

  const messageText =
    status === 'success'
      ? 'Your email has been successfully verified.'
      : status === 'pending'
        ? 'Please wait a moment while we verify your details.'
        : "We couldn't verify your email. This might be due to an invalid or expired link. Please try again.";

  const altText =
    status === 'success'
      ? 'Email Verified'
      : status === 'pending'
        ? 'Pending Verification'
        : 'Verification Failed';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white shadow-md rounded-lg p-8 w-full max-w-md text-center">
        <img
          src="/images/kolabryaLogo.png"
          alt={altText}
          className="h-16 w-16 mx-auto mb-6"
        />

        <h1 className="text-2xl font-semibold text-gray-800 mb-2">
          {headingText}
        </h1>

        <p className="text-gray-600 text-sm mb-4">{messageText}</p>

        {status === 'pending' && (
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-6"></div>
        )}

        {status === 'success' && (
          <>
            <p className="text-gray-500 text-sm mb-4">
              Redirecting in{" "}
              <span className="font-medium text-gray-800">{countdown}</span>{" "}
              second{countdown !== 1 ? "s" : ""}
            </p>

            <div className="w-full h-2 bg-gray-200 rounded-full mb-6 overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-1000 ease-linear"
                style={{ width: `${(5 - countdown) / 5 * 100}%` }}
              ></div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default EmailVerified;