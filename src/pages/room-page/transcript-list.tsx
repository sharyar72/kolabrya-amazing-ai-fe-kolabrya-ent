import React, { useState } from "react";
import colors from "styles/color";
const transcript = {
    id: "feri3",
    title: "AlphaCorp",
    file: "Employee Feedback.pdf",
    summary:
        "The document contains an interview with John Doe, an HR Specialist, conducted by Alice Brown. The discussion focuses on a performance review meeting held in January 2024 regarding improvement strategies for Mike Davis.",
    details: [
        "John explains his role in supporting senior executives, while Mike assists his peers with training sessions.",
        "The meeting was a formal discussion about skill development and future performance expectations.",
        "Confidentiality and fair evaluation methods were highlighted in the document.",
        "It concludes with recommendations for a mentorship program for Mike.",
    ],
};

const TranscriptList = () => {
    const [feedback, setFeedback] = useState("");




    return (
        <div className="bg-gray-50 p-4 shadow-md rounded-lg border border-gray-200 w-full  mx-auto flex flex-col ">
            {/* Question ID */}
         <div className=" rounded-lg mt-2 flex-grow overflow-y-auto">
         <h3 className="text-blue-600 font-semibold">{transcript.id}</h3>
            <p className="text-gray-900 font-medium mt-2">Summarize this</p>

            {/* Scrollable Content */}
            <div className="bg-[#eef5ff] p-4 mt-2 rounded-lg ">
                <h2 className="text-lg font-bold">{transcript.title}</h2>
                <p className="text-gray-700 text-sm font-semibold">
                    {`The document "${transcript.file}"`} contains:
                </p>
                <p className="text-gray-700 mt-2">{transcript.summary}</p>
                <ul className="list-disc ml-6 mt-2 text-gray-600">
                    {transcript.details.map((point, idx) => (
                        <li key={idx}>{point}</li>
                    ))}
                </ul>

                {/* Buttons */}
                <div className="mt-4 flex space-x-2 justify-end">
                    <button className="px-3 py-1 bg-blue-500 text-white rounded text-xs">Cite</button>
                    <button className="px-3 py-1 bg-blue-500 text-white rounded text-xs">Copy</button>
                    <button className="px-3 py-1 bg-blue-500 text-white rounded text-xs">Save</button>
                    <button className="px-3 py-1 bg-blue-500 text-white rounded text-xs">Generate Visuals</button>
                    <button className="px-3 py-1 bg-blue-500 text-white rounded text-xs">Download</button>
                </div>
            </div>
         </div>

            {/* Fixed Input Box */}
            <div className="mt-2 sticky bottom-0 bg-gray-50 p-4 border-t border-gray-300">
                <input
                    type="text"
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="Provide your feedback..."
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                />
            </div>
        </div>
    );
}


export default TranscriptList;
