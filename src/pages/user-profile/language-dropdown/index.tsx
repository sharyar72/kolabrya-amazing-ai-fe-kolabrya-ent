import DashboardLayoutCard from "components/common/DashboardLayoutCard/dashboard-layout-cards";
import React, { useState } from "react";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";

const LanguageDropdown = () => {
    const [language, setLanguage] = useState({ id: 4, name: "English (UK)" });
    const [isOpen, setIsOpen] = useState(false);
    const languages = [
        { id: 1, name: "English (Canadian)" },
        { id: 2, name: "English (American)" },
        { id: 3, name: "English (Australian)" },
        { id: 4, name: "English (UK)" },
    ];


    return (
        <DashboardLayoutCard title="Language Selection">
            <div className="relative flex items-start">
                {/* Label */}
                <label className="block text-black text-xl font-semibold mb-1">Language</label>

                {/* Dropdown Button */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="bg-blue-500 text-white px-5 py-2 rounded-md flex justify-between ms-5 items-center w-56"
                >
                     {language.name}
                    {isOpen ? <IoIosArrowBack className="text-white text-xl" /> : <IoIosArrowForward className="text-white text-xl " />}

                </button>

                {/* Dropdown Options */}
                {isOpen && (
                    <div className=" mt-1 w-56 bg-white border border-gray-300 rounded-md shadow-lg">
                        {languages.map((lang: any) => (
                            <button
                            key={lang.id}
                                className={`block w-full text-left px-5 py-2 text-black hover:bg-gray-100 ${ lang.id === language.id ? "bg-blue-500 text-white" : ""
                                    }`}
                                onClick={() => {
                                    setLanguage(lang);
                                    setIsOpen(false);
                                }}
                            >
                                 {lang.name}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayoutCard>
    );
};

export default LanguageDropdown;
