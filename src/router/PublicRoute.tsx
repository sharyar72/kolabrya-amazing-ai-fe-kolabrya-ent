import { RouteComponentProps } from "types/common.types";

const PublicRoute = (props: RouteComponentProps) => {
  const { Component, ...rest } = props;
  return <Component {...rest} />;
};

export default PublicRoute;
