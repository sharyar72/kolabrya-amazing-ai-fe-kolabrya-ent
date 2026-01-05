
import routes from "router/routes";
import { setCases } from "store/slices/case-slice";
import { clearCaseData } from "store/slices/caseFileSlice";
import { setLibraryCase } from "store/slices/file-slice";
import { set_case_uuid, set_sidebar_value } from "store/slices/user-slice";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import colors from "styles/color";

export const GetMenuItems = () => {
  const dispatch = useAppDispatch();
  const { userType, subscription, subscriptionType } = useAppSelector((state) => state.userReducer.value);
  const employmentLaw = process.env.REACT_EMPLOYMENT_LAW === 'true'; // Ensure to get the correct boolean value
  const themeColor = '#fff';

  let menuItems = [];


  if (subscriptionType === 3) {
    menuItems = [
      // {
      //   name: "",
      //   iconSrc: "/images/close.svg",
      //   onClick: () => dispatch(set_sidebar_value(false)),
      //   isTooltip: true,
      //   tooltipTitle: "Close Sidebar",
      //   isVisible: true,
      //   subscriptionRequired: false,
      // },
      {
        name: "Case Library",
        iconSrc: "/images/home.svg",
        route: routes.home,
        isTooltip: false,
        tooltipTitle: "",
        isVisible: true,
        subscriptionRequired: false,
      },
      {
        name: "Doc Enhancement",
        iconSrc: "/images/logging.png",
        route: routes.insuranceReportEdit,
        isTooltip: false,
        isNew: true,
        tooltipTitle: "",
        isVisible: true,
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
        name: "Billing",
        iconSrc: "/images/bill.png",
        route: routes.billingDetails,
        isTooltip: false,
        tooltipTitle: "",
        isVisible: true,
        subscriptionRequired: subscription ? false : true,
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
      // {
      //   name: "",
      //   iconSrc: "/images/close.svg",
      //   onClick: () => dispatch(set_sidebar_value(false)),
      //   isTooltip: true,
      //   tooltipTitle: "Close Sidebar",
      //   isVisible: true,
      //   subscriptionRequired: false,
      // },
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
        name: "Medical Chronology",
        iconSrc: "/images/home.svg",
        route: routes.healthInsuranceHomeInvestigation,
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
        isNew: true,
        tooltipTitle: "",
        isVisible: userType === 'assistant' ? false : true,
        subscriptionRequired: subscription ? false : true,
      },
      {
        name: "Audio Transcription",
        iconSrc: "/images/transcript.png",
        route: routes.audioTranscription,
        isTooltip: false,
        tooltipTitle: "",
        isVisible: userType === 'assistant' ? false : true,
        subscriptionRequired: false,
      },
      {
        name: "Doc Assistant",
        iconSrc: "/images/scan.png",
        route: routes.externalDocument,
        isTooltip: false,
        tooltipTitle: "",
        isVisible: userType === 'assistant' ? false : true,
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
        isVisible: userType === 'assistant' ? false : true,
        subscriptionRequired: subscription ? false : true,
      },
      {
        name: "Interview Library",
        iconSrc: "/images/library.svg",
        route: routes.meetingHistory,
        isTooltip: false,
        tooltipTitle: "",
        isVisible: userType === 'assistant' ? false : true,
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
        isVisible: userType === 'assistant' ? false : true,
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
interface GetInsuranceItemsProps {
  requestUuid: string
}
export const GetInsuranceItems = () => {
  const dispatch = useAppDispatch();
  const themeColor = '#fff';
  const { userType, subscription, subscriptionType } = useAppSelector((state) => state.userReducer.value);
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
    // {
    //   name: "",
    //   iconSrc: "/images/left-arrow.png",
    //   onClick: () => {
    //     dispatch(setLibraryCase([]));
    //     dispatch(clearCaseData())
    //     dispatch(set_case_uuid(''))
    //   },
    //   route: `${routes.home}`,
    //   isTooltip: false,
    //   tooltipTitle: "",
    //   isVisible: true,
    //   subscriptionRequired: true,
    // },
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
      route: routes?.intelligentAnalysis
        ?.replace(":currentComponent", 'Document-Assistant')
        ?.replace(":caseuuid", caseUuid),
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: true,
    }
    ,
    {
    
      name: "Interactive Map",
      iconSrc: "/images/compare.png",
      route: `/${routes?.InteractiveMap
        ?.replace(":caseuuid", caseUuid)}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: true,
    }
    ,
    {
      name: "Transcript Summary",
      iconSrc: "/images/summary.png",
      route: routes?.intelligentAnalysis
        ?.replace(":currentComponent", 'Summary-Analysis')
        ?.replace(":caseuuid", caseUuid),
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: true,
    }
    ,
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
      name: "Generate Report",
      iconSrc: "/images/create.png",
      route: `/generateReport/${caseUuid}`,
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
      name: "Text Enhancement",
      iconSrc: "/images/ai-technology.png",
      route: `${routes?.textEnhancement?.replace(":caseuuid", caseUuid)}`,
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

  ];


  // Filter out the menu items that are not visible
  return {
    color: "white",
    menuItems: menuItems.filter(item => item.isVisible),
    themeColor: themeColor
  };
};
export const GetInsuranceMenuItems = () => {
  const dispatch = useAppDispatch();
  const { userType, caseUuid, subscriptionType } = useAppSelector((state) => state.userReducer.value);
  const themeColor = colors.secondary;
  const menuItems = [
    // {
    //   name: "",
    //   iconSrc: "/images/left-arrow.png",
    //   onClick: () => {
    //     dispatch(setLibraryCase([]));
    //     dispatch(clearCaseData())
    //     dispatch(set_case_uuid(''))
    //   },
    //   route: `${subscriptionType === 3 ? routes.home : routes?.healthInsuranceHomeInvestigation}`,
    //   isTooltip: false,
    //   tooltipTitle: "",
    //   isVisible: true,
    //   subscriptionRequired: true,
    // },
    {
      name: "Add Files",
      iconSrc: "/images/business-report.png",
      route: `/insuraceSummary/${caseUuid}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: true,
    },
     {
      name: "Generate Summaries ",
      iconSrc: "/images/writing.png",
      route: `/generate/summaries/${caseUuid}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible:  true,
      subscriptionRequired: false,
    },
  
    {
      name: "Summary Viewer",
      iconSrc: "/images/summary-viewer.png",
      route: `/summaryViewer/${caseUuid}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: true,
      subscriptionRequired: true,
    },
    {
      name: "Combine Summary",
      iconSrc: "/images/search-summary.png",
      route: `/combineSummary/${caseUuid}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: false,
      subscriptionRequired: true,
    },
    {
      name: "Download Summaries",
      iconSrc: "/images/writing.png",
      route: `/insurance/mysummaries/${caseUuid}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: subscriptionType == 3 ? true : false,
      subscriptionRequired: false,
    },
   

    {
      name: "Intelligent Analysis",
      iconSrc: "/images/data-analysis.png",
      route: `/document/insurance/${caseUuid}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: false,
      subscriptionRequired: true,
    }
    ,
    {
      name: "Intelligent Analysis",
      iconSrc: "/images/data-analysis.png",
      route: `/draftMediation/${caseUuid}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: subscriptionType == 3 ? true : false,
      subscriptionRequired: true,
    }
    ,
     {
      name: "Draft Mediation",
      iconSrc: "/images/pie-chart-white.png",
      route: `/mediationReport/${caseUuid}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: subscriptionType == 3 ? true : false,
      subscriptionRequired: true,
    },
    {
      name: "Medical Report",
      iconSrc: "/images/checkup.png",
      route: `/medicalReport/${caseUuid}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: subscriptionType == 3 ? true : false,
      subscriptionRequired: true,
    },
       {
      name: "AI Settlement ",
      iconSrc: "/images/currency.png",
      route: `/aiSettlement/${caseUuid}`,
      isTooltip: false,
      tooltipTitle: "",
      isVisible: subscriptionType == 3 ? true : false,
      subscriptionRequired: false,
    }

    // {
    //   name: "Liability Overview",
    //   iconSrc: "/images/graphic_eq.png",
    //   route: `/draftMediatio/${caseUuid}`,
    //   isTooltip: false,
    //   tooltipTitle: "",
    //   isVisible: subscriptionType == 3 ? true : false,
    //   subscriptionRequired: true,
    // }
    // ,
    // {
    //   name: "Inconsistencies",
    //   iconSrc: "/images/sketching.png",
    //   route: `/mediationRepor/${caseUuid}`,
    //   isTooltip: false,
    //   tooltipTitle: "",
    //   isVisible: subscriptionType == 3 ? true : false,
    //   subscriptionRequired: true,
    // }
    ,


  ];


  // Filter out the menu items that are not visible
  return {
    color: "white",
    menuItems: menuItems.filter(item => item.isVisible),
    themeColor: themeColor
  };
};