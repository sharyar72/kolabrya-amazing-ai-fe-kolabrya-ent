import React, { useEffect, useState } from "react";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";

interface AccordionProps {
  title: string;
  children: React.ReactNode;
  isRequired?: boolean;
  parentElement?: any;
  sectionId?: string; // Unique identifier for each section 
  openSections?: string[]; // Track open sections in parent 
  toggleAccordion?: (sectionId: string) => void;
  open?: boolean // Function to toggle open state 
}

const Accordion: React.FC<AccordionProps> = ({
  sectionId,
  toggleAccordion,
  children,
  title,
  isRequired,
  parentElement,
  open
}) => {
  const [isOpen, setIsOpen] = useState(false);



  useEffect(() => {
    if (open) setIsOpen(open);
  }, [open])

  return (
    <div className="rounded-lg m-3">
      {/* Accordion Header */}
      {/* <div
        id={`accordion-${sectionId}`}
        className={`${isOpen ? "bg-[#003864] rounded-t-2xl text-white" : "bg-[#E7F6FF] rounded-2xl text-black"} text-center px-3 justify-between p-1 cursor-pointer flex items-center`}
        onClick={() => {
          setIsOpen(!isOpen);
          if (toggleAccordion && sectionId) {
            toggleAccordion(sectionId);
          }
        }}
      >
        <h2 className="text-lg font-bold">
          {title} {isRequired && <span className="text-[#F66868] ms-2">*</span>} {parentElement === sectionId && parentElement !== undefined && sectionId !== undefined ? <span className="text-[#FFA500] text-xs ">(This Field is Missing)</span> : ""}
        </h2>
        <div>
          {isOpen ? <IoIosArrowUp className="text-lg" /> : <IoIosArrowDown className="text-lg" />}
        </div>
      </div> */}

      {/* Accordion Body */}
      {!isOpen && (
        <div id={`section-${sectionId}`} className="p-4 bg-white  rounded-md transition-all duration-300">
          {children}
          {isRequired && (
            <div className="flex justify-end">
              <p className="text-[#F66868] text-xs">* is Required</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Accordion;

