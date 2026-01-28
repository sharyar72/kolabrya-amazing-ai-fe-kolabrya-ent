import { CloseOutlined } from "@mui/icons-material";
import { motion } from "framer-motion";
import { setUserGotItFalse } from "store/slices/popup";
import { useAppDispatch } from "store/store-hooks";

export default function GetStartedTooltip() {
  const dispatch = useAppDispatch();

  const handleGotIt = () => {
    dispatch(setUserGotItFalse());
  };

  return (
    <div className="absolute bottom-[-90px] right-[-20px] w-[318px] z-40 p-1">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="relative bg-slate-900 rounded-md shadow-md p-3 w-[100%] border text-white  border-white pointer-events-auto"
      >
        <div className="flex justify-end items-start mb-1">

          <CloseOutlined
            onClick={handleGotIt}
            className="text-white cursor-pointer !text-sm "
          />
        </div>
        <p className="text-white">Click <b>“Generate Response”</b>  to see how Kolabrya optimizes the answer to the example prompt — or <b>enter your own to try it yourself.</b>
        </p>

        {/* <p className="text-sm text-gray-700 font-semibold mb-2 leading-tight text-left">
          Select your jurisdiction on the left and describe your legal task below.
        </p>

        <p className="text-sm text-gray-500 italic font-medium leading-snug mb-2 text-left">
          Example: “Create an outline for a memorandum of law addressing the enforceability of non-compete agreements in California”
        </p> */}

        {/* Arrow */}
        {/* Arrow (now on top of popup) */}
        <div className="absolute left-1/2 transform -translate-x-1/2 -translate-y-2 w-2 h-2 bg-slate-900 top-1 border-t border-l border-white rotate-45"></div>

      </motion.div>
    </div>
  );
}
