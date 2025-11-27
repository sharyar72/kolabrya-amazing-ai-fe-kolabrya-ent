import { CircularProgress, Input } from "@mui/material";
import AllegationEntryForm from "components/AllegationTable/allegation-table";
import Accordion from "components/common/Accordian/AccordianComponent";
import UserInput from "components/userInput/userInput";
import React, { useEffect, useState } from "react";

interface DetailAccordianProps {
  onQueryDataChange?: (data: any) => void;
  accordianLoader?: Boolean;
  accordionData: any;
  parentElement?: any;
  openSections?: string[]; // Track open sections in parent
  toggleAccordion?: (sectionId: string) => void;
  isEdit?: Boolean
}

const DetailAccordion: React.FC<DetailAccordianProps> = ({
  onQueryDataChange,
  accordianLoader,
  accordionData,
  openSections,
  parentElement,
  toggleAccordion,
  isEdit
}) => {
  const [questions, setQuestions] = useState<any[]>([]);

  // Accordion data ko local state me copy karein
  useEffect(() => {
    if (accordionData?.length) {
      setQuestions(
        accordionData.map((section: any) => ({
          ...section,
          questions: section.questions.map((question: any) => ({
            ...question,
            response: {
              ...question.response,
              answer: question.response?.answer || "", // Ensure empty string by default
            },
          })),
        }))
      );
    }
  }, [accordionData]);

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | string,
    sectionUuid: string,
    questionUuid: string,
    formattedText?: boolean
  ) => {
    // const textarea = event.target;

    // // Reset height to auto to recalculate the correct height
    // textarea.style.height = "auto";

    // // Set height based on the content
    // textarea.style.height = `${textarea.scrollHeight}px`;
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

    // Parent component ko notify karein
    if (onQueryDataChange) {
      onQueryDataChange({ requestUuid: questionUuid, request: value });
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
          <Accordion parentElement={parentElement} openSections={openSections} toggleAccordion={toggleAccordion} sectionId={section?.requestUuid} title={section.title} isRequired={section?.required}>
            <div className={` block mx-auto w-[90%]`}>
              {section.questions.map((question: any, questionIndex: number) => (
                <div key={questionIndex} className="py-3">
                  <label
                    htmlFor={question.id}
                    className="block text-sm font-medium text-gray-700"
                  >
                    {isEdit && !(question?.response?.form) ?

                      <UserInput userInput={question?.queryName} /> :
                      (question?.response?.form || question?.textArea) ? null
                        : question.queryName}
                  </label>
                  {isEdit && !(question?.response?.form) ? (
                    <>

                      <Input
                        multiline
                        type="text"
                        value={question?.response?.answer}
                        id={question?.requestUuid}
                        onChange={(e) =>
                          handleInputChange(e, section?.requestUuid, question?.requestUuid)
                        }
                        rows={question.textArea ? 10 : 0}
                        placeholder={question?.placeholder}
                        className="mt-3 p-2 block w-[95%] mx-auto rounded-md border border-blue-400 outline-none shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </>
                  ) : question?.textArea ? (
                    <AllegationEntryForm
                      inputText={question?.response?.answer?.trim?.() ? question.response.answer : null}
                      handleInputChange={handleInputChange}
                      sectionId={section?.requestUuid}
                      requestUuid={question?.requestUuid}
                    />
                  ) : (
                    <Input
                      multiline
                      required={!!section?.required} // Cleaner boolean check
                      type="text"
                      value={question?.response?.answer}
                      id={question?.requestUuid}
                      onChange={(e) =>
                        handleInputChange(e, section?.requestUuid, question?.requestUuid)
                      }
                      placeholder={question?.placeholder}
                      className="mt-3 p-2 block w-[95%] mx-auto rounded-md border border-blue-400 outline-none shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                  )}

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
