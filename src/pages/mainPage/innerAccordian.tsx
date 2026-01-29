import { CircularProgress, Input } from "@mui/material";
import AllegationEntryForm from "components/AllegationTable/allegation-table";
import Accordion from "components/common/Accordian/AccordianComponent";
import UserInput from "components/userInput/userInput";
import React, { useEffect, useState } from "react";
import {
  MdOutlineQuestionAnswer,
  MdOutlineAssignment,
  MdOutlineFactCheck,
  MdOutlineHistory,
  MdOutlineGavel,
  MdOutlineBalance,
  MdOutlinePerson,
  MdOutlinePolicy,
  MdOutlineRule,
  MdOutlineAssessment,
  MdHelpOutline,
  MdInfoOutline,
  MdOutlineEdit,
  MdOutlineDescription,
  MdOutlineContentPaste,
  MdOutlineFeedback,
  MdOutlineArticle,
  MdOutlineHelpCenter
} from "react-icons/md";

const sectionIcons = [
  <MdOutlineQuestionAnswer />,
  <MdOutlineAssignment />,
  <MdOutlineFactCheck />,
  <MdOutlineHistory />,
  <MdOutlineGavel />,
  <MdOutlineBalance />,
  <MdOutlinePerson />,
  <MdOutlinePolicy />,
  <MdOutlineRule />,
  <MdOutlineAssessment />
];

interface DetailAccordianProps {
  onQueryDataChange?: (data: any) => void;
  accordianLoader?: Boolean;
  accordionData: any;
  parentElement?: any;
  openSections?: string[]; // Track open sections in parent
  toggleAccordion?: (sectionId: string) => void;
  isEdit?: boolean;
  queryData?: any[];
}

const DetailAccordion: React.FC<DetailAccordianProps> = ({
  onQueryDataChange,
  accordianLoader,
  accordionData,
  openSections,
  parentElement,
  toggleAccordion,
  isEdit,
  queryData
}) => {
  const [questions, setQuestions] = useState<any[]>([]);
  console.log("DetailAccordion Render:", {
    hasQuestions: questions.length,
    accordionDataLength: accordionData?.length,
    loader: accordianLoader
  });
  // Accordion data ko local state me copy karein
  useEffect(() => {
    if (accordionData?.length) {
      const newQuestions = accordionData.map((section: any) => ({
        ...section,
        questions: section.questions.map((question: any) => {
          // Check if there's a pre-filled answer in queryData
          const existingResponse = queryData?.find(
            (item: any) => item.requestUuid === question.requestUuid
          );

          return {
            ...question,
            response: {
              ...(question.response || {}),
              answer: existingResponse?.request || question.response?.answer || "",
              form: existingResponse?.form || question.response?.form || "",
              requestUuid: existingResponse?.requestUuid || question.response?.requestUuid || "",
            },
          };
        }),
      }));

      // Only update if there is a real change in the answers compared to current state
      // This prevents the focus loss/blinking when parent updates queryData after handleInputChange
      setQuestions((prevQuestions) => {
        const isDifferent = JSON.stringify(newQuestions) !== JSON.stringify(prevQuestions);
        return isDifferent ? newQuestions : prevQuestions;
      });
    }
  }, [accordionData, queryData]);
  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | string,
    sectionUuid: string,
    questionUuid: string,
    formattedText?: boolean
  ) => {
    const value = formattedText ? event : (event as React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>).target.value;
    const updatedQuestions = questions.map((section) => {
      if (section.requestUuid === sectionUuid) {
        return {
          ...section,
          questions: section.questions.map((question: any) => {

            if (question?.requestUuid === questionUuid || question?.response?.requestUuid === questionUuid) {
              return {
                ...question,
                response: {
                  ...question.response,
                  answer: value, // Update the answer in the local state
                },
              };
            }
            return question;
          }),
        };
      }
      return section;
    });

    setQuestions(updatedQuestions);

    // Find the updated question to get its current response state
    const targetQuestion = updatedQuestions
      .flatMap(section => section.questions)
      .find(q => q.requestUuid === questionUuid || q.response?.requestUuid === questionUuid);

    // Parent component ko notify karein
    if (onQueryDataChange) {
      onQueryDataChange({
        ...targetQuestion?.response,
        requestUuid: questionUuid,
        request: value
      });
    }
  };

  return (
    <div className="">
      {accordianLoader ? (
        <div className="flex justify-center">
          <CircularProgress />
        </div>
      ) : questions.length ? (
        questions.map((section, sectionIndex) => (
          <Accordion
            parentElement={parentElement}
            openSections={openSections}
            open={openSections?.includes(section?.requestUuid)}
            toggleAccordion={toggleAccordion}
            sectionId={section?.requestUuid}
            title={section.title}
            isRequired={section?.required}
            icon={sectionIcons[sectionIndex % sectionIcons.length]}
          >
            { }
            <div className={`grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 mx-auto w-[95%] py-6`}>
              {section.questions.map((question: any, questionIndex: number) => (
                <div
                  key={questionIndex}
                  className={`flex flex-col p-5 bg-white border border-gray-100 rounded-2xl transition-all duration-300 hover:shadow-lg hover:border-blue-100 hover:scale-[1.01] ${question.textArea ? 'col-span-full' : ''}`}
                >
                  <label
                    htmlFor={question.id}
                    className="flex items-start gap-2 text-[14px] font-medium text-[#4B5563] mb-3"
                  >
                    <span>
                      {isEdit && !(question?.response?.form) ? (
                        <> <UserInput userInput={question?.queryName} />
                          {/* {console.log(question, { isEdit }, question?.response?.form)} */}

                        </>


                      ) : (question?.response?.form || question?.textArea) ? null : (
                        <>
                          {question.queryName}

                        </>

                      )}
                    </span>
                  </label>
                  <div className="flex-grow flex flex-col justify-end">
                    {isEdit && !(question?.response?.form) ? (
                      <Input
                        multiline
                        disableUnderline
                        type="text"
                        value={question?.response?.answer}
                        id={question?.requestUuid}
                        onChange={(e) =>
                          handleInputChange(e, section?.requestUuid, question?.requestUuid)
                        }
                        rows={question.textArea ? 10 : 0}
                        placeholder={question?.placeholder}
                        sx={{
                          width: '100%',
                          height: '100%',
                          backgroundColor: '#F9FAFB',
                          border: '1px solid #E5E7EB',
                          borderRadius: '12px',
                          padding: '16px 20px',
                          fontSize: '14px',
                          color: '#1F2937',
                          lineHeight: '1.6',
                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                          display: 'flex',
                          alignItems: 'start',
                          '&.Mui-focused': {
                            borderColor: '#0090FF',
                            backgroundColor: '#fff',
                            boxShadow: '0 8px 30px rgba(0, 144, 255, 0.12)',
                            transform: 'translateY(-1px)'
                          },
                          '& .MuiInputBase-input': {
                            height: '100% !important',
                            '&::placeholder': {
                              color: '#9CA3AF',
                              opacity: 0.8
                            }
                          }
                        }}
                      />
                    ) : (question?.textArea || question?.response?.form) ? (
                      <div className="w-full h-full">
                        <AllegationEntryForm
                          inputText={question?.response?.answer?.trim?.() ? question.response.answer : null}
                          handleInputChange={handleInputChange}
                          sectionId={section?.requestUuid}
                          requestUuid={question?.requestUuid}
                        />
                      </div>
                    ) : (
                      <Input
                        multiline
                        disableUnderline
                        required={!!section?.required}
                        type="text"
                        value={question?.response?.answer}
                        id={question?.requestUuid}
                        onChange={(e) =>
                          handleInputChange(e, section?.requestUuid, question?.requestUuid)
                        }
                        placeholder={question?.placeholder}
                        sx={{
                          width: '100%',
                          height: '100%',
                          backgroundColor: '#F9FAFB',
                          border: '1px solid #E5E7EB',
                          borderRadius: '12px',
                          padding: '16px 20px',
                          fontSize: '14px',
                          color: '#1F2937',
                          lineHeight: '1.6',
                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                          display: 'flex',
                          alignItems: 'start',
                          '&.Mui-focused': {
                            borderColor: '#0090FF',
                            backgroundColor: '#fff',
                            boxShadow: '0 8px 30px rgba(0, 144, 255, 0.12)',
                            transform: 'translateY(-1px)'
                          },
                          '& .MuiInputBase-input': {
                            padding: 0,
                            height: '100% !important',
                            '&::placeholder': {
                              color: '#9CA3AF',
                              opacity: 0.8
                            }
                          }
                        }}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Accordion>
        ))
      ) : null}
    </div>
  );
};

export default DetailAccordion;