import { FieldErrors } from "react-hook-form";
import routes from "router/routes";
import { set_sidebar_value } from "store/slices/user-slice";
import { useAppDispatch, useAppSelector } from "store/store-hooks";

import { Styles, SxProps } from "types/common.types";

export const getError = (name: string, errors: FieldErrors) => {
  if (!Object.keys(errors).length) return undefined;

  return name
    .split(".")
    .map((item) => (item as any).replaceAll("[", "").replaceAll("]", ""))
    .reduce((prev, curr) => (prev ? prev[curr] : prev), errors as any);
};

export const getStyles = <T extends string = string>(
  mainStyles: Styles,
  customStyles?: Styles
) => {
  return (names: T | T[], sx?: SxProps): { sx: SxProps } => {
    let ms: SxProps = {},
      cs: SxProps = {},
      es = sx ?? {};

    if (Array.isArray(names)) {
      ms = {};
      cs = {};

      names.forEach((name) => {
        ms = {
          ...ms,
          ...mainStyles[name],
        } as SxProps;

        const newCs = customStyles?.[name];
        if (newCs)
          cs = {
            ...cs,
            ...newCs,
          } as SxProps;
      });
    } else {
      ms = mainStyles[names];
      cs = customStyles?.[names] ?? {};
    }

    const resultantStyles = { ...ms, ...es, ...cs } as SxProps;

    return { sx: resultantStyles };
  };
};

export const formatDateForUI = (dateStr: any) => {
  if (!dateStr || typeof dateStr !== 'string' || !dateStr.includes("-")) return dateStr;
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  // Assume yyyy-mm-dd -> mm-dd-yyyy
  if (parts[0].length === 4) {
    return `${parts[1]}-${parts[2]}-${parts[0]}`;
  }
  return dateStr;
};

export const formatDateForAPI = (dateStr: any) => {
  if (!dateStr || typeof dateStr !== 'string' || !dateStr.includes("-")) return dateStr;
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  // Assume mm-dd-yyyy -> yyyy-mm-dd
  if (parts[2].length === 4) {
    return `${parts[2]}-${parts[0]}-${parts[1]}`;
  }
  return dateStr;
};


