import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import {
  FormControl,
  FormHelperText,
  InputAdornment,
  InputBase,
  InputBaseProps,
  InputLabel,
} from "@mui/material";
import React from "react";
import { Controller, FieldValues } from "react-hook-form";
// Assuming these imports are correct for your project
import { getError } from "utils/common";
import { BaseFormElementProps } from "types/form.types";

// --- MODIFIED TYPE DEFINITION ---
// Added 'errorMsg' to the props to allow passing the error text manually
type InputProps<T extends FieldValues> = BaseFormElementProps<T> & InputBaseProps & {
  errorMsg?: string;
  disableUnderline?: boolean;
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
  min, // min is destructured but overridden by custom logic below
  endicon,
  errorMsg, // <-- Destructured the new prop
  disableUnderline,
  ...rest
}: InputProps<T>) => {
  // --- Datetime Logic ---
  const localMinDateTime = React.useMemo(() => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    // Format: YYYY-MM-DDTHH:MM as required by the datetime-local input
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  }, []);

  // --- MODIFIED LOGIC ---
  const inputProps: InputBaseProps["inputProps"] = {};

  if (type === "datetime-local") {
    inputProps.min = localMinDateTime;
  } else if (type === "date") {
    inputProps.min = "1000-01-01";
    inputProps.max = "9999-12-31";
  }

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
              <InputBase
                type={type}
                placeholder={placeholder}
                error={!!error}
                startAdornment={
                  <InputAdornment position="start">{icon}</InputAdornment>
                }
                endAdornment={
                  error ? <ReportProblemIcon color="error" /> : endicon
                }
                rows={rows}
                inputProps={inputProps}
                {...rest}
                {...field}
              />
              {/* RHF error message handled here */}
              {error && <FormHelperText error>{error.message}</FormHelperText>}
            </FormControl>
          );
        }}
      />
    );
  }

  // --- MODIFIED FALLBACK (Uncontrolled) LOGIC ---
  // This handles the case where `control` is not passed, allowing manual error display.
  return (
    <FormControl fullWidth>
      {label && (
        <InputLabel sx={{ display: "flex", fontSize: "14px" }} shrink htmlFor={`input-${name}`}>
          {label} {image}
        </InputLabel>
      )}
      <InputBase
        name={name}
        type={type}
        placeholder={placeholder}
        // Use the manually passed 'errorMsg' to trigger error styling
        error={!!errorMsg}
        startAdornment={<InputAdornment position="start">{icon}</InputAdornment>}
        endAdornment={
          // Show the error icon if an error message is present
          errorMsg ? <ReportProblemIcon color="error" /> : endicon
        }
        rows={rows}
        inputProps={inputProps}
        {...rest}
      />
      {/* Manually passed error message is shown here */}
      {errorMsg && <FormHelperText error>{errorMsg}</FormHelperText>}
    </FormControl>
  );
};

export default Input;