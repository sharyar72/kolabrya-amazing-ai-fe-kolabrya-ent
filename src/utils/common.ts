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
  if (!dateStr) return dateStr;
  
  let date: Date;
  if (dateStr instanceof Date) {
    date = dateStr;
  } else if (typeof dateStr === 'string') {
    // If it's already in mm-dd-yyyy format, return it
    if (/^\d{2}-\d{2}-\d{4}$/.test(dateStr)) return dateStr;
    
    // If it's in yyyy-mm-dd format
    if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
      const parts = dateStr.split('T')[0].split('-');
      return `${parts[1]}-${parts[2]}-${parts[0]}`;
    }
    
    date = new Date(dateStr);
  } else {
    return dateStr;
  }

  if (isNaN(date.getTime())) return dateStr;

  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const year = date.getFullYear();
  return `${month}-${day}-${year}`;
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


