import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import {
  FormControl,
  FormHelperText,
  IconButton,
  InputAdornment,
  InputBase,
  InputBaseProps,
  InputLabel,
} from "@mui/material";
import React, { useRef } from "react";
import { Controller, FieldValues } from "react-hook-form";
import InputMask from "react-input-mask";
import { getError } from "utils/common";
import { BaseFormElementProps } from "types/form.types";

type InputProps<T extends FieldValues> = BaseFormElementProps<T> & InputBaseProps & {
  errorMsg?: string;
  disableUnderline?: boolean;
  mask?: string;
};

const Input = <T extends FieldValues>({
  image,
  name,
  control,
  label,
  type = "text",
  rules,
  placeholder,
  rows = 3,
  icon,
  min,
  endicon,
  errorMsg,
  disableUnderline,
  mask,
  ...rest
}: InputProps<T>) => {
  const hiddenDateInputRef = useRef<HTMLInputElement>(null);

  const localMinDateTime = React.useMemo(() => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  }, []);

  const inputProps: InputBaseProps["inputProps"] = {};

  if (type === "datetime-local") {
    inputProps.min = localMinDateTime;
  } else if (type === "date" && !mask) {
    inputProps.min = "1000-01-01";
    inputProps.max = "9999-12-31";
  }

  const handleCalendarClick = () => {
    const input = hiddenDateInputRef.current as any;
    if (input) {
      if (typeof input.showPicker === 'function') {
        input.showPicker();
      } else {
        input.click();
      }
    }
  };

  const renderInput = (fieldProps: any, error: any) => {
    const onDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value; // yyyy-mm-dd
      if (val) {
        const [y, m, d] = val.split('-');
        const formattedDate = `${m}-${d}-${y}`;
        fieldProps.onChange({
          target: {
            name: fieldProps.name || name,
            value: formattedDate
          }
        });
      }
    };

    const calendarAdornment = type === "date" && mask ? (
      <InputAdornment position="end">
        <IconButton size="small" onClick={handleCalendarClick} sx={{ p: 0.5 }}>
          <CalendarMonthIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </InputAdornment>
    ) : null;

    const { disabled, readOnly, ...otherRest } = rest;

    const commonProps = {
      placeholder: placeholder,
      error: !!error,
      startAdornment: <InputAdornment position="start">{icon}</InputAdornment>,
      endAdornment: error ? <ReportProblemIcon color="error" /> : (calendarAdornment || endicon),
      rows: rows,
      inputProps: inputProps,
      disabled,
      readOnly,
      ...otherRest
    };

    if (mask) {
      const { disabled: _d, readOnly: _r, ...childProps } = commonProps;
      return (
        <>
          <InputMask
            mask={mask}
            value={fieldProps.value || ""}
            onChange={fieldProps.onChange}
            onBlur={fieldProps.onBlur}
            disabled={disabled}
            readOnly={readOnly}
          >
            {(maskProps: any) => (
              <InputBase
                {...childProps}
                {...maskProps}
                type={type === "date" ? "text" : type}
              />
            )}
          </InputMask>
          {type === "date" && (
            <input
              type="date"
              ref={hiddenDateInputRef}
              onChange={onDateChange}
              style={{
                position: 'absolute',
                visibility: 'hidden',
                width: 0,
                height: 0,
                pointerEvents: 'none'
              }}
            />
          )}
        </>
      );
    }

    return (
      <>
        <InputBase
          {...commonProps}
          {...fieldProps}
          type={type}
        />
        {type === "date" && mask && (
          <input
            type="date"
            ref={hiddenDateInputRef}
            onChange={onDateChange}
            style={{
              position: 'absolute',
              visibility: 'hidden',
              width: 0,
              height: 0,
              pointerEvents: 'none'
            }}
          />
        )}
      </>
    );
  };

  // --- Render Logic (Controlled by React Hook Form) ---
  if (control) {
    return (
      <Controller
        name={name}
        control={control}
        rules={rules}
        render={({ field, formState: { errors } }) => {
          const error = getError(name, errors);
          return (
            <FormControl fullWidth>
              {label && (
                <InputLabel sx={{ display: "flex", fontSize: "14px" }} shrink htmlFor={field.name}>
                  {label} {image}
                </InputLabel>
              )}
              {renderInput(field, error)}
              {/* RHF error message handled here */}
              {error && <FormHelperText error>{error.message}</FormHelperText>}
            </FormControl>
          );
        }}
      />
    );
  }

  // --- MODIFIED FALLBACK (Uncontrolled) LOGIC ---
  return (
    <FormControl fullWidth>
      {label && (
        <InputLabel sx={{ display: "flex", fontSize: "14px" }} shrink htmlFor={`input-${name}`}>
          {label} {image}
        </InputLabel>
      )}
      {renderInput({ name, ...rest }, errorMsg)}
      {/* Manually passed error message is shown here */}
      {errorMsg && <FormHelperText error>{errorMsg}</FormHelperText>}
    </FormControl>
  );
};

export default Input;
