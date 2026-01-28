import { Box } from "@mui/material";
import useToggle from "hooks/useToggle";
import { useState } from "react";
import { CustomStyles } from "types/common.types";
import { getStyles } from "utils/common";
import defaultStyles, { StylesClasses } from "./styles";
import { useDetectClickOutside } from "react-detect-click-outside";

type InformationBoxProps = {
  label: string;
  value?: string;
  info?: {
    heading?: string;
    description?: string | React.ReactNode;
  };
  customStyles?: CustomStyles<StylesClasses>;
  infoDescription: string;
  waysToImprove?: string;
  type?: string;
};

const InformationBox = ({
  label,
  value,
  info,
  customStyles,
  infoDescription,
  waysToImprove,
  type,
}: InformationBoxProps) => {
  const { isOpen, show, hide } = useToggle();

  const styles = getStyles<StylesClasses>(defaultStyles, customStyles);
  const [insightToggle, setInsightToggle] = useState<any>(false);
  const [infoToggle, setinfoToggle] = useState<boolean>(false);
  const closeDropdown = () => {
    setInsightToggle(false);
    hide();
  };
  const ref = useDetectClickOutside({ onTriggered: closeDropdown });

  const ShortInfo = () => (
    <Box {...styles("infoWrapper")}>
      <Box {...styles("description")} fontWeight={400}>
        {(info?.description &&
          `Rationale for the score: ${info?.description}`) ||
          "No text"}
        <br />
        <br />
        {(waysToImprove && `Ways to improve: ${waysToImprove}`) || ""}
      </Box>
    </Box>
  );

  const DetailInfo = () => (
    <Box {...styles("infoWrapperWhite")}>
      <Box {...styles("description")}>{info?.description}</Box>
    </Box>
  );

  return (
    <Box {...styles("mainWrapper")}>
      <Box {...styles("wrapper")}>
        {/* <Box
          {...styles("label")}
          onMouseEnter={() => {
            show();
            setinfoToggle(true);
            setInsightToggle(false);
          }}
          onMouseLeave={() => {
            hide();
            setinfoToggle(false);
          }}
        >
          {label}
        </Box> */}

        <Box {...styles("value")}>{value || "-"}</Box>
        <Box
          ref={ref}
          component={"button"}
          sx={{
            background: insightToggle ? "black" : "#0B5FFF",
            color: "white",
            fontFamily: "Inter",
            fontSize: "12px",
            fontStyle: "normal",
            fontWeight: "400",
            lineHeight: "140%",
            letterSpacing: "-0.48px",
            borderRadius: "4px",
            padding: "4px 8px",
            // width: "100%",
          }}
          onClick={() => {
            setInsightToggle(!insightToggle);
            show();
          }}
        >
          Get Insights
        </Box>
      </Box>

      {infoToggle && (
        <Box {...styles("infoWrapper")}>
          <Box {...styles("description")}>
            <Box component={"span"} {...styles("heading")}>
              {info?.heading}:
            </Box>{" "}
            {infoDescription}
          </Box>
        </Box>
      )}

      {insightToggle && info?.description ? (
        type === "detailed" ? (
          <DetailInfo />
        ) : // <ShortInfo />
          null
      ) : null}
    </Box>
  );
};

export default InformationBox;
