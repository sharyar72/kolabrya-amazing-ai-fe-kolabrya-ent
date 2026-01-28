import { useState } from "react";

const useToggle = (initialValue = false) => {
  const [state, setState] = useState(initialValue);

  const show = () => {
    setState(true);
  };

  const hide = () => {
    setState(false);
  };

  const toggle = () => {
    setState((prev) => !prev);
  };

  return { isOpen: state, show, hide, toggle };
};

export default useToggle;
