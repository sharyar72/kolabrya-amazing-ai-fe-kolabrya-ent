import React from 'react';
import DOMPurify from 'dompurify';
import "./userInput.css";

interface UserInputProps {
    userInput: string;
}

const UserInputSummary: React.FC<UserInputProps> = ({ userInput }) => {
    // Sanitize and transform <a> tags
    const cleanHTML = DOMPurify.sanitize(userInput, {
        ADD_ATTR: ['target', 'rel'], // allow target + rel attrs
    });

    // Convert all <a> tags to open in new tab safely
    const updatedHTML = cleanHTML.replace(
        /<a\s+([^>]*href="[^"]+"[^>]*)>/g,
        '<a $1 target="_blank" rel="noopener noreferrer" class="highlighted-link">'
    );

    return (
        <div className="user-input-container">
            <div dangerouslySetInnerHTML={{ __html: updatedHTML }} />
        </div>
    );
};

export default UserInputSummary;
