
import routes from "router/routes";
import { setCases } from "store/slices/case-slice";
import { clearCaseData } from "store/slices/caseFileSlice";
import { setLibraryCase } from "store/slices/file-slice";
import { set_case_uuid, set_sidebar_value } from "store/slices/user-slice";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import colors from "styles/color";

export const GetMenuItems = () => {
  const dispatch = useAppDispatch();
  const { userType, subscription , subscriptionType} = useAppSelector((state) => state.userReducer.value);
  const employmentLaw = process.env.REACT_EMPLOYMENT_LAW === 'true'; // Ensure to get the correct boolean value
  const themeColor = '#fff';
 
  let menuItems = [];
console.log({userType});

if (subscriptionType === 3) {
  menuItems = [
     {
      name: "",
      iconSrc: "/images/close.svg",
      onClick: () => dispatch(set_sidebar_value(false)),
      isTooltip: true,
      tooltipTitle: "Close Sidebar",
      isVisible: true,
      subscriptionRequired: false,
    },
    {
      name: "Case Library",
      iconSrc: "/images/home.svg",
      route: routes.home,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: false,
    },
    // {
    //   name: "Investigation Law",
    //   iconSrc: "/images/briefcase.svg",
    //   route: routes.caseHome,
    //   isTooltip: false,
    //   tooltipTitle: "",
    //   isVisible: true,
    //   subscriptionRequired: false,
    // },
    
    {
      name: "Settings",
      iconSrc: "/images/settings.svg",
      route: routes.password,
      isTooltip: true,
      tooltipTitle: "Settings",
      isVisible: true,
      subscriptionRequired: false,
    },
   
  ];
} else {
  menuItems = [
    {
      name: "",
      iconSrc: "/images/close.svg",
      onClick: () => dispatch(set_sidebar_value(false)),
      isTooltip: true,
      tooltipTitle: "Close Sidebar",
      isVisible: true,
      subscriptionRequired: false,
    },
    {
      name: "Case Library",
      iconSrc: "/images/home.svg",
      route: routes.home,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: subscription ? false : true,
    },
      {
      name: "Doc Enhancement",
      iconSrc: "/images/logging.png",
      route: routes.insuranceReportEdit,
      isTooltip: false,
      isNew : true ,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: subscription ? false : true,
    },
    {
      name: "Audio Transcription",
      iconSrc: "/images/transcript.png",
      route: routes.audioTranscription,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: false,
    },
    {
      name: "Doc Assistant",
      iconSrc: "/images/scan.png",
      route: routes.externalDocument,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: false,
    },
   
    {
      name: "Title IX Investigation",
      iconSrc: "/images/briefcase.svg",
      route: routes.titleIXInvestigation,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: employmentLaw,
      subscriptionRequired: subscription ? false : true,
    },
    {
      name: "Interview",
      iconSrc: "/images/interview.svg",
      route: routes?.meetingAssistant,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: subscription ? false : true,
    },
    {
      name: "Interview Library",
      iconSrc: "/images/library.svg",
      route: routes.meetingHistory,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: subscription ? false : true,
    },
    
    {
      name: "Admin",
      iconSrc: "/images/adminIcon.svg",
      route: routes.admin,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: userType === "admin",
      subscriptionRequired: subscription ? false : true,
    },
    {
      name: "Resource Center",
      iconSrc: "/images/user-guide.png",
      onClick: () => window.open('https://www.kolabrya.com/documentation'),
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: true,
    },
    {
      name: "Settings",
      iconSrc: "/images/settings.svg",
      route: routes.password,
      isTooltip: true,
      tooltipTitle: "Settings",
      isVisible: true,
      subscriptionRequired: subscription ? false : true,
    },
  ];
}


  return {
    menuItems: menuItems.filter(item => item.isVisible),
    themeColor: themeColor,
    color: colors.secondary
  };
};
interface GetInsuranceItemsProps{
  requestUuid : string 
}
export const GetInsuranceItems = () => {
  const dispatch = useAppDispatch();
  const themeColor = '#fff';

  // The route now uses the 'requestUuid' prop instead of a hardcoded value
  const menuItems = [
    {
      name: "",
      iconSrc: "/images/close.svg",
      onClick: () => dispatch(set_sidebar_value(false)),
      isTooltip: true,
      tooltipTitle: "Close Sidebar",
      isVisible: true,
      subscriptionRequired: false,
    },
    {
      name: "Case Library",
      iconSrc: "/images/home.svg",
      route: routes.caseHistory,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: true,
    },
     
    {
      name: "Setting",
      iconSrc: "/images/settings.svg",
      route: routes.settings,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: true,
    },
  ];

  return {
    menuItems: menuItems.filter(item => item.isVisible),
    themeColor: themeColor,
    color: colors.secondary,
  };
};
export const GetDashboardMenuItems = () => {
  const dispatch = useAppDispatch();
  const { userType, caseUuid } = useAppSelector((state) => state.userReducer.value);
  const employmentLaw = process.env.REACT_EMPLOYMENT_LAW === 'true'; // Ensure to get the correct boolean value
  const themeColor = colors.secondary;
  const menuItems = [
    {
      name: "",
      iconSrc: "/images/left-arrow.png",
      onClick: () => {
        dispatch(setLibraryCase([]));
        dispatch(clearCaseData())
        dispatch(set_case_uuid(''))
      },
      route: `${routes.home}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: true,
    },
    {
      name: "Dashboard",
      iconSrc: "/images/business-report.png",
      route: `/userDashboard/${caseUuid}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: true,
    },
    {
      name: "Documents",
      iconSrc: "/images/writing.png",
      route: `${routes?.documents?.replace(":caseuuid", caseUuid)}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: false,
    },
    {
      name: "Intelligent Analysis",
      iconSrc: "/images/compare.png",
      route: `${routes?.intelligentAnalysis?.replace(":caseuuid", caseUuid)}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: true,
    },
    {
      name: "Case Visualizer",
      iconSrc: "/images/focus.png",
      route: `${routes?.caseVisualizer?.replace(":caseuuid", caseUuid)}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: true,
    },
    {
      name: "Text Enhancement",
      iconSrc: "/images/ai-technology.png",
      route: `${routes?.textEnhancement?.replace(":caseuuid", caseUuid)}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: true,
    },
    {
      name: "Interview Assistant",
      iconSrc: "/images/interview.png",
      route: `${routes?.interviewAnalysis.replace(":caseUuid", caseUuid)}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: true,
    },
    {
      name: "Saved Responses",
      iconSrc: "/images/approve.png",
      route: `/saveResponses/${caseUuid}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: true,
    },
    {
      name: "Generate Report",
      iconSrc: "/images/create.png",
      route: `/generateReport/${caseUuid}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: true,
    },
  ];


  // Filter out the menu items that are not visible
  return {
    color: "white",
    menuItems: menuItems.filter(item => item.isVisible),
    themeColor: themeColor
  };
};