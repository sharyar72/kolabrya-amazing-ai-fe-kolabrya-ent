import React, { useEffect } from "react";

const Checking = (props: any) => {
  useEffect(() => {
    // localStorage.setItem("guestuser", "true");

    return () => {
      console.log("compoent gaya bhai");
      //   localStorage.removeItem("guestuser");
    };
  }, []);

  return <div>Checking</div>;
};

export default Checking;
