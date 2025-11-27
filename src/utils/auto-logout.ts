
import { useNavigate } from '@reach/router';
import React from 'react';
import { useIdleTimer } from 'react-idle-timer';
import routes from 'router/routes';
import { clearUserData } from 'store/slices/user-slice';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';

const AutoLogout: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const min = process.env.REACT_APP_AUTO_LOGOUT_TIME;
  const { subscription, subscriptionType } = useAppSelector(
    (state) => state.userReducer.value
  );




  // Function to log out the user
  const handleOnIdle = React.useCallback(() => {
    dispatch(clearUserData());
    const keysToPreserve = [
      "persist:chatLimit",
      "persist:jurdistion_law_things",
      "persist:userGotIt"
    ];

    Object.keys(localStorage).forEach((key) => {
      // Skip removing sessionId and any keys in keysToPreserve
      if (!keysToPreserve.includes(key) && key !== "sessionId") {
        localStorage.removeItem(key);
      }
    });
    
    // Check subscription status and redirect accordingly
    if (subscription === false && subscriptionType === 3) {
      window.location.href = routes.magicSignup;
    } else {
      window.location.href = routes.login;
    }
  }, [dispatch, navigate, subscription, subscriptionType]);

  // Set up the idle timer with a timeout of 2 minutes (120000 milliseconds)
  useIdleTimer({
    timeout: Number(min) * 60 * 1000,
    onIdle: handleOnIdle,
    debounce: 500,
  });


  return null;
};

export default AutoLogout;
