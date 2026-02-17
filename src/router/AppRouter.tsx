import { Router } from "@reach/router";
import { VerifyEmail } from "pages/verify-email/verify-email";
import TermsAndConditions from "pages/term-condition/term-conditions";
import PrivacyAndPolicy from "pages/privacy-policy/privacy-policy";
import { Meetinghistory } from "pages";
import { EmailVerification } from "pages/email-verification/email-verification";
import { LoginPage } from "pages/login/login-page";
import { RoomPage } from "pages/room-page/room-page";
import { SignUpPage } from "pages/signup/signup-page";
import { WelcomePage } from "pages/welcome-page/welcome-page";
import ProtectedRoute from "router/ProtectedRoute";
import { GuestRoomPage } from "pages/guest-room-page/room-page";
import Profile from "pages/settings/profile/profile";
import Security from "pages/settings/security/security";
import Settings from "pages/settings/settings";
import AuthRoute from "./AuthRoute";
import GuestRoute from "./GuestRoute";
import PublicRoute from "./PublicRoute";
import routes from "./routes";
import { HistoryDetailPage } from "pages/historyDetailsPage/historyDetailsPage";
import Success from "pages/success/success";
import Failure from "pages/failure/failure";
import Plan from "pages/settings/plan/plan";
import Payment from "pages/settings/payment/payment";
import ForgetPassword from "pages/forgetPassword/forgetPassword";
import RecoveryMsil from "pages/forgetPassword/recoveryMail";
import ChangePassword from "pages/forgetPassword/changePassword";
import { Welcome2Page } from "pages/welcome-page/welcome2page";
import UserProfile from "pages/user-profile/userProfile";
import KolabryaAssisstant from "pages/kolabrya-assisstant/kolabrya-assisstant";
import DocumentAssitant from "pages/document-assistant/document-assistant";
import ClearThread from "pages/clear-thread/clear-thread";
import ReportAssistant from "pages/report=assistant/report-assistant";
import Home from "pages/mainPage/home";
import EmploymentLaw from "pages/employment-law/employmenLaw";
import Admin from "pages/admin/admin";
import OTP from "pages/otp/otp";
import SummaryAnalysis from "pages/summary-analysis/summary-analysis";
import WorkPlaceInvestigation from "pages/workplace-investigation/workplace-investigation";
import TitleIXInvestigation from "pages/title-ix-investigation/title-ix-investigation";
import MarkdownTesting from "pages/markdown-testing/markdown-testing";
import CaseLibraryDashboard from "pages/mainPage/case-library-dashboard";
import GenerateReport from "pages/mainPage/generate-report";
import SaveResponse from "components/saveResponse";
import CaseDetails from "pages/mainPage/caseDetails";
import InterviewAnalysis from "pages/interview-analysis/interview-analysis";
import CaseVisual from "components/common/AnalysisComponent/case-visualizer";
import TextEnhancement from "components/common/AnalysisComponent/text-enhancement";
import CaseHistory from "pages/case-history/case-history";
import ExternalDocument from "pages/external-document/external-document";
import AudioTranscript from "pages/audio-transcription/audio-transcription";
import SingleAudioTranscript from "pages/single-audio-transcript/single-audio-transcript";
import { useAppSelector } from "store/store-hooks";
import { useEffect } from "react";
import { navigate } from "@reach/router";
import Documents from "pages/documents/documents";
import { MultiLLM } from "pages/kolabrya/kolabrya-input";
import KolabryaAudioTranscription from "pages/kolabrya/kolabrya-audio-transcription/kolabrya-audio-transcription";
import KolabryaAudioSingleTranscription from "pages/kolabrya/kolabrya-audio-transcription/kolabrya-single-audio-transcription/kolabrya-single-audio-transcription";
import InsuranceMain from "pages/insurance-main/insurance-main";
import InsuranceSummary from "pages/insurance-summary/insurance-summary";
import ExternalDocumentExternal from "pages/external-document/external-document-parent";
import NotFoundPage from "pages/not-found";
import MagicSignup from "pages/magic-signup/magic-signup";
import InsuranceSummaryMagic from "pages/insurance-summary-magic/insurance-summary-magic";
import MagicLinkSent from "pages/magic-link/magic-link";
import EmailVerified from "pages/email-verified/email-verified";
import InsuranceReportEdit from "pages/insurance-report-edit/insurance-report-edit";
import AssistantHome from "pages/mainPage/assistant-home";
import CombineSummary from "pages/combine-summary/combine-summary";
import MyInsuranceSummary from "pages/my-insurance-summaries/insurance-summaries";
import ExternalDocumentHealthInsurance from "pages/external-document-insurance/external-document-insurance";
import SummaryViewer from "pages/summary-viewer/summary-viewer";
import DraftMediation from "pages/draft-mediation/draft-mediation";
import MediationReport from "pages/mediation-report/mediation-report";
import GenerateSummaries from "pages/generate-summaries/generate-summaries";
import MedicalReport from "pages/medical-report/medical-report";
import AISettlement from "pages/ai-settlement/ai-settlement";
import InteractiveMap from "pages/interactive-map/interactive-map";
import CreateBilling from "pages/create-billing/create-billing";
import AiCaseCreationPage from "pages/ai-case-creation";
import AddCasePage from "pages/add-case";
import EditCasePage from "pages/edit-case";
import ManualAddCase from "pages/manual-add-case/manual-add-case";
import EnterpriseDashboard from "pages/enterprise-dashboard/enterprise-dashboard";
import EnterpriseMediationReport from "pages/enterprise-mediation/enterprise-mediation-report";
import KpiAnalytics from "pages/kpi-analytics/kpi-analytics";


const AppRouter = () => {
  const { isLoggedIn, subscription, subscriptionType, userType } = useAppSelector(
    (state) => state.userReducer.value
  );

  useEffect(() => {
    if (isLoggedIn && !subscription && (subscriptionType === 1)) {
      navigate(routes.externalDocument);
    }
  }, [isLoggedIn, subscription, subscriptionType]);

  console.log(typeof (subscriptionType), "type");

  return (
    <Router className="h-full">
      <AuthRoute Component={LoginPage} path={routes.login} />
      <AuthRoute Component={LoginPage} path={routes.loginWithParam} />
      <AuthRoute Component={SignUpPage} path={routes.signUp} />
      <AuthRoute Component={SignUpPage} path={routes.signUpWithoutParam} />
      <AuthRoute Component={MultiLLM} path={routes.multiLLM} />
      <AuthRoute Component={MagicSignup} path={routes.magicSignup} />
      <AuthRoute Component={MagicLinkSent} path={routes.magicLinkSent} />
      <AuthRoute Component={EmailVerified} path={routes.magicLinkSentWithId} />

      <GuestRoute
        Component={GuestRoomPage}
        path="/guest-room/:roomId"
        roomId=""
      />

      <PublicRoute Component={VerifyEmail} path={routes.verifyEmail} />
      <PublicRoute
        Component={EmailVerification}
        path={routes.emailVerification}
      />
      <PublicRoute Component={ForgetPassword} path={routes.forgetPassword} />

      <PublicRoute Component={RecoveryMsil} path={routes.recovery} />
      <PublicRoute Component={ChangePassword} path={routes.changePasswrd} />
      <PublicRoute Component={AudioTranscript} path={routes.audioTranscription} />
      <ProtectedRoute Component={RoomPage} path="room/:roomId/:ia" roomId="" />
      <ProtectedRoute Component={Meetinghistory} path={routes.meetingHistory} />
      <ProtectedRoute Component={KolabryaAssisstant} path={routes.kolabryaAssistant} />
      <ProtectedRoute Component={DocumentAssitant} path={routes.documentAssistant} />
      <ProtectedRoute Component={ReportAssistant} path={routes.reportAssistant} />
      <ProtectedRoute Component={MarkdownTesting} path={"/markdown-testing"} />
      <PublicRoute Component={TermsAndConditions} path={routes.termsCondition} />
      <PublicRoute Component={PrivacyAndPolicy} path={routes.privacyPolicy} />
      <PublicRoute Component={ClearThread} path={routes.clearThread} />
      <ProtectedRoute Component={EmploymentLaw} path={routes.employmentLaw} />
      <ProtectedRoute Component={SummaryAnalysis} path={routes.summaryAnalysis} />
      <ProtectedRoute Component={WorkPlaceInvestigation} path={routes.workplaceInvestigation} />
      <ProtectedRoute Component={CaseVisual} path={routes.caseVisualizer} />
      <ProtectedRoute Component={TextEnhancement} path={routes.textEnhancement} />
      <ProtectedRoute Component={CaseHistory} path={routes.caseHistory} />
      <ProtectedRoute Component={ExternalDocumentExternal} path={routes.externalDocument} />
      <ProtectedRoute Component={SingleAudioTranscript} path={routes.singleAudioTranscript} />
      <ProtectedRoute Component={Documents} path={routes.documents} />
      <ProtectedRoute Component={KolabryaAudioTranscription} path={routes.kolabryaAudioTranscription} />
      <ProtectedRoute Component={KolabryaAudioSingleTranscription} path={routes.kolabryaAudioTranscriptionWithId} />
      <ProtectedRoute Component={InsuranceSummary} path={routes.insuranceSummary} />
      <ProtectedRoute Component={CombineSummary} path={routes.combineSummary} />
      <ProtectedRoute Component={MyInsuranceSummary} path={routes.myInsuranceSummaries} />
      <ProtectedRoute Component={InsuranceSummaryMagic} path={routes.magicInsuranceSummary} />
      <ProtectedRoute Component={ExternalDocumentHealthInsurance} path={routes.externalInsurance} />
      <ProtectedRoute Component={InsuranceReportEdit} path={routes.insuranceReportEdit} />
      <ProtectedRoute Component={MediationReport} path={routes.medicalReport} />
      <ProtectedRoute Component={MedicalReport} path={routes.mediationReport} />
      <ProtectedRoute Component={GenerateSummaries} path={routes.generateSummaries} />
      <ProtectedRoute Component={AISettlement} path={routes.aiSettlement} />
      <ProtectedRoute Component={InteractiveMap} path={routes.InteractiveMap} />
      <ProtectedRoute Component={CreateBilling} path={routes.billingDetails} />
      <ProtectedRoute Component={AiCaseCreationPage} path={routes.aiCaseCreation} />
      <ProtectedRoute Component={AddCasePage} path={routes.addCase} />
      <ProtectedRoute Component={EditCasePage} path={routes.editCase} />
      <ProtectedRoute Component={ManualAddCase} path={routes.manualCaseCreation} />
      <ProtectedRoute
        path={routes.intelligentAnalysis}
        Component={WorkPlaceInvestigation}
      />

      <ProtectedRoute
        path={routes.casevisualizer}
        Component={CaseVisual}
      />

      <ProtectedRoute
        path={routes.textenhance}
        Component={TextEnhancement}
      />
      <ProtectedRoute Component={TitleIXInvestigation} path={routes.titleIXInvestigation} />
      <ProtectedRoute Component={DraftMediation} path={routes.draftMediation} />
      <ProtectedRoute
        Component={HistoryDetailPage}
        path={routes.historyDetail}
        roomId=""
      />
      <ProtectedRoute Component={SummaryViewer} path={routes.summaryViewer} />
      <ProtectedRoute
        Component={InsuranceMain}
        path={routes.healthInsuranceHomeInvestigation}
        roomId=""
      />
      <ProtectedRoute
        Component={
          subscriptionType === 3
            ? (subscription ? InsuranceMain : InsuranceSummaryMagic)
            : (subscriptionType === 2 ? MultiLLM : (userType === "assistant") ? AssistantHome : EnterpriseDashboard)
        }
        path={routes.home}
        roomId=""
      />

      <ProtectedRoute Component={userType === 'assistant' ? AssistantHome : Home} path={routes.caseHome} />
      <ProtectedRoute
        Component={CaseLibraryDashboard}
        path={routes.dashboard}
        roomId=""
      />
      <ProtectedRoute Component={EnterpriseMediationReport} path={routes.enterpriseMediation} />
      <ProtectedRoute Component={GenerateReport} path={routes.generateReport} />
      <ProtectedRoute Component={CaseDetails} path={routes.saveResponses} />
      <ProtectedRoute Component={InterviewAnalysis} path={routes.interviewAnalysis} />
      <ProtectedRoute
        Component={Welcome2Page}
        path={routes.meetingAssistant}
        roomId=""
      />
      <PublicRoute
        Component={OTP}
        path={routes.otp}
      />
      <ProtectedRoute
        Component={Success}
        path={routes.success}
      />
      <ProtectedRoute
        Component={Failure}
        path={routes.fail}
      />
      <ProtectedRoute
        Component={UserProfile}
        path={routes.password}
      />
      <ProtectedRoute Component={Admin} path={routes.admin} />
      <ProtectedRoute Component={KpiAnalytics} path={routes.kpiAnalytics} />

      <ProtectedRoute Component={Settings} path={routes.settings}>
        <ProtectedRoute Component={Profile} path="profile" />
        <ProtectedRoute Component={Security} path="security" />
        <ProtectedRoute Component={Plan} path="plan" />
        <ProtectedRoute Component={Payment} path="payment" />
      </ProtectedRoute>

      {/* 404 Default Route - Must be last */}
      <ProtectedRoute default Component={NotFoundPage} path="*" />
    </Router>
  );
};

export default AppRouter;