import { AxiosError, AxiosResponse } from "axios";
import { FieldValues } from "react-hook-form";

export type NetworkResponse<T extends FieldValues = FieldValues> =
  AxiosResponse<{ body: T }>;
export type NetworkError = AxiosError<{ message: string }>;
