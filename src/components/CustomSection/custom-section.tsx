import React, { useState } from "react";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";

type Section = {
  id: string;
  name: string;
  description: string;
};

export default function CustomSections() {
  const [sections, setSections] = useState<Section[]>([]);
 const [showSection,setShowSection] = useState(false) 
  const addNewSectionAtTop = () => {
    const id = Date.now().toString();
    const newSection: Section = {
      id,
      name: "",
      description: "",
    };
    // add at beginning so it appears at top
    setSections(prev => [newSection, ...prev]);
  };

  const updateSection = (id: string, fields: Partial<Section>) => {
    setSections(prev =>
      prev.map(s => (s.id === id ? { ...s, ...fields } : s))
    );
  };

  const removeSection = (id: string) => {
    setSections(prev => prev.filter(s => s.id !== id));
  };

  return (
    <div className="w-full mx-auto p-2">
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-3">
            <button
              onClick={addNewSectionAtTop}
              className="flex items-center gap-2 text-lg font-medium text-gray-800"
              aria-label="Add Section"
              type="button"
            >
              <span className="text-2xl">＋</span>
              <span>Custom Sections</span>
            </button>
            <div className="ml-2 px-3 py-1 rounded-full bg-gray-100 text-sm text-gray-700">
              {sections.length} Sections
            </div>
          </div>

          {/* collapse/expand indicator (visual only) */}
          <button onClick={()=>setShowSection(!showSection)} type="button" className="text-gray-400">{showSection ? <IoIosArrowUp/> :<IoIosArrowDown/>}</button>
        </div>

        {/* list of sections (newest on top) */}
       {showSection ?   <div className="space-y-4">
          {sections.map((sec, idx) => (
            <div
              key={sec.id}
              className="rounded-md border border-gray-100 bg-gray-50 p-4"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="text-sm font-semibold text-gray-700">
                  Add New Section
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => removeSection(sec.id)}
                    className="text-sm text-red-500"
                  >
                    Remove
                  </button>
                </div>
              </div>

              <input
                value={sec.name}
                onChange={(e) => updateSection(sec.id, { name: e.target.value })}
                placeholder="Section Name"
                className="w-full mb-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-gray-700 placeholder-gray-400"
              />

              <textarea
                value={sec.description}
                onChange={(e) => updateSection(sec.id, { description: e.target.value })}
                placeholder="Section Description"
                rows={3}
                className="w-full mb-3 rounded-md border border-gray-200 bg-white px-3 py-2 text-gray-700 placeholder-gray-400"
              />

              <div className="text-right">
                <button
                  onClick={() => {
                    // Example: you could save each section or collapse it
                    alert("Section added/updated");
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white"
                >
                  ＋ Add Section
                </button>
              </div>
            </div>
          ))}

          {/* show a hint when no sections */}
          {sections.length === 0 && (
            <div className="rounded-md border border-dashed border-gray-200 bg-gray-50 p-6 text-center text-gray-500">
              Click the <strong>＋ Custom Sections</strong> button above to add a new
              section.
            </div>
          )}
        </div> : null }
      </div>
    </div>
  );
}
