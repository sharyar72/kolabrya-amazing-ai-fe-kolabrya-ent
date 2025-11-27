import { FieldValues, UseControllerProps } from "react-hook-form";

export type BaseFormElementProps<T extends FieldValues> =
  UseControllerProps<T> & {
    label?: string;
    name: string;
    placeholder?: string;
    image?: any;
    icon?: any;
    endicon?: any;
    min? : any ;
  };

export type UserDetailsForm = {
  email: string;
  password: string;
  subscriptionType : number;
};

export type SessionDetailsForm = {
  meetingLink: string;
  title: string;
  agenda: string;
  otherContext: string;

};
export type SessionForm = {
  meetingLink: string;
  title: string;
  agenda: string;
  otherContext: string;

};
export type ResponseForm = {
  question?: string;
  reWriteUuid? : string


};
export type RoomSessionForm = {
  agenda: string;
  otherContext: string;

};

export type GoogleAuthType = {
  email: string;
  iss: string;
  family_name: string;
  given_name: string;
  picture: string;
  email_verified: boolean;
  subscriptionType : Number;
};
export type WorkplaceInvestigationProps = {
  changeComponent: (component: string) => void,
  currentComponent : string,
  postQuestion? : (number?:number , caseUuid? :string , schemeQuestion? :string)=>void;
  isWorkPlace? : boolean;
  showOldUi? : boolean;
  setOldUi? : (value:boolean)=>void;
  handleTabChange?: (newValue: string) => void;
  caseuuid?: string 
};
export type EmploymentLawProps = {
  changeComponent: (component: string) => void,
  isWorkPlace : boolean
};

export type forgetPassword = {
  email: string
}
export type changePassword = {
  password: string
}
export type changeUserPassword = {
  currPassword: string;
  newPassword: string;
  assistantName: string;

}