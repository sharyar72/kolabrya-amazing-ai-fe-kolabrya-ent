import React, { useEffect } from 'react';
import DOMPurify from 'dompurify';
import "./userInput.css"
import ReactMarkdown from 'react-markdown';

interface UserInputProps {
    userInput: string;
}

const UserInput: React.FC<UserInputProps> = ({ userInput }) => {

   

    const cleanHTML = DOMPurify.sanitize(userInput);

    // Check if the input contains Markdown syntax
    const isMarkdown = /[*_~`]/.test(userInput);

    // Render the input based on its content
    return (
        <div className='user-input-container'>
            {isMarkdown ? (
                <ReactMarkdown>{userInput}</ReactMarkdown>
            ) : (
                <div dangerouslySetInnerHTML={{ __html: cleanHTML }} />
            )}
        </div>
    );
}

export default UserInput;
