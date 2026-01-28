import React from 'react';
import { SxProps } from "@mui/material";
import { RouteComponentProps as DefaultRouteComponentProps } from "@reach/router";

export type Styles<T extends string = string> = Record<T, SxProps>;
export type { SxProps };
export type CustomStyles<T extends string = string> = Partial<Styles<T>>;
declare global {
  interface Window {
    __refreshTokenInit__?: boolean;
    __isTokenRefreshing?: boolean;
  }
}
export type RouteComponentProps<T = any> = DefaultRouteComponentProps & {
  Component: (props: T) => React.ReactElement;
} & T;
