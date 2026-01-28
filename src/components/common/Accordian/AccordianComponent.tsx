import React, { useEffect, useState } from "react";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import colors from "styles/color";

interface AccordionProps {
  title: string;
  children: React.ReactNode;
  isRequired?: boolean;
  parentElement?: any;
  sectionId?: string; // Unique identifier for each section 
  openSections?: string[]; // Track open sections in parent 
  toggleAccordion?: (sectionId: string) => void;
  open?: boolean; // Function to toggle open state 
  icon?: React.ReactNode;
}

const Accordion: React.FC<AccordionProps> = ({
  sectionId,
  toggleAccordion,
  children,
  title,
  isRequired,
  parentElement,
  open,
  icon
}) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (open !== undefined) setIsOpen(open);
  }, [open]);

  return (
    <div className="rounded-xl m-4 overflow-hidden shadow-sm border border-gray-100 bg-white transition-all duration-300 hover:shadow-md">
      {/* Accordion Header */}
      <div
        id={`accordion-${sectionId}`}
        className={`flex items-center justify-between px-6 py-4 cursor-pointer transition-colors duration-300 ${isOpen ? "bg-[#fff] text-[#003864]" : "bg-white text-[#003864] hover:bg-gray-50"
          }`}
        onClick={() => {
          const nextState = !isOpen;
          setIsOpen(nextState);
          if (toggleAccordion && sectionId) {
            toggleAccordion(sectionId);
          }
        }}
      >
        <div className="flex items-center gap-3">
          {icon && <div className={`text-xl bg-blue-50 text-blue-500 rounded-md p-2`}>{icon}</div>}
          <h2 className={`text-base font-semibold ${isOpen ? "text-[#003864]" : "text-[#003864]"}`}>
            {title}
          </h2>
          {isRequired && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isOpen ? "bg-red-600 text-white" : "bg-red-600 text-white"
              }`}>
              Required
            </span>
          )}
          {parentElement === sectionId && sectionId !== undefined && (
            <span className="text-[#FFA500] text-xs font-medium bg-orange-50 px-2 py-0.5 rounded-full">
              Field is Missing
            </span>
          )}
        </div>
        <div className={`transition-transform duration-300 ${isOpen ? "rotate-180" : "rotate-0"}`}>
          <IoIosArrowDown className="text-xl" />
        </div>
      </div>

      {/* Accordion Body */}
      <div
        className={`grid transition-all duration-300 ease-in-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
      >
        <div className="overflow-hidden">
          <div id={`section-${sectionId}`} className="p-6 bg-white border-t border-gray-100">
            {children}
            {isRequired && (
              <div className="flex justify-end mt-4">
                <p className="text-gray-400 text-[10px] uppercase tracking-wider font-semibold">
                  * Mandatory Field
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Accordion;

