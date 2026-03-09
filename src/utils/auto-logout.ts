
import { useNavigate } from '@reach/router';
import React from 'react';
import { useIdleTimer } from 'react-idle-timer';
import routes from 'router/routes';
import { clearUserData, set_logo } from 'store/slices/user-slice';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';

import { logout as logoutUtil } from 'utils/functions';
import { persistor } from 'store/store';

const AutoLogout: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const min = import.meta.env.VITE_AUTO_LOGOUT_TIME;
  const { subscription, subscriptionType } = useAppSelector(
    (state) => state.userReducer.value
  );




  // Function to log out the user
  const handleOnIdle = React.useCallback(() => {
    logoutUtil(
      dispatch,
      clearUserData,
      set_logo,
      persistor,
      null, // navigate is not compatible with window.location used in functions.ts if passed as null
      routes,
      subscription,
      subscriptionType
    );
  }, [dispatch, subscription, subscriptionType]);

  // Set up the idle timer with a timeout of 2 minutes (120000 milliseconds)
  useIdleTimer({
    timeout: Number(min) * 60 * 1000,
    onIdle: handleOnIdle,
    debounce: 500,
  });


  return null;
};

export default AutoLogout;
