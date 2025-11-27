import UserInput from 'components/userInput/userInput';
import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from "rehype-raw";

const MarkdownTesting = () => {
    const answerText = `
The investigation revealed that the workplace conflict escalated over three months. Mr. Brown stated he felt targeted by his supervisor ^1^, while the department's new hybrid work policy contributed to communication challenges. His supervisor, Ms. White, denied any targeting and said performance issues were documented ^2^. Two team members witnessed several tense exchanges ^3^.
---
Citations:
*  ^1^ Document Name: Brown_Complaint.docx, Text: "My supervisor has been consistently targeting me since the quarterly review..."
*  ^2^ Document Name: White_Response.pdf, Text: "I have never targeted Mr. Brown. All performance concerns were properly documented..."
*  ^3^ Document Name: Team_Witness_Statements.docx, Text: "We observed multiple heated discussions between Mr. Brown and Ms. White..."
`;

    return (
        <div className="p-5">
            <UserInput userInput=''/>
            {/* <div className="grid grid-cols-2 gap-2">
              
                <div className="w-full h-[80vh] overflow-scroll p-2">
                    <p className="text-2xl">Before</p>
                    <p>{answerText}</p>
                </div>

     
                <div className="w-full h-[80vh] overflow-scroll p-2">
                    <p className="text-2xl">After</p>
                    <ReactMarkdown
                        className="mt-5 markdown"
                        rehypePlugins={[rehypeRaw]}
                    >
                         {answerText
                    ?.replace(/\^([^\^]+)\^/g, '<sup>$1</sup>') 
                    ?.replace(/^- /gm, '- ') 
                }
                    </ReactMarkdown>
                </div>
            </div>

            Additional Styling for Markdown
            <style >{`
                .markdown ul {
                    list-style-type: disc;
                    margin-left: 1.5rem;
                }
                .markdown li {
                    margin-bottom: 0.5rem;
                }
            `}</style> */}
        </div>
    );
};

export default MarkdownTesting;
