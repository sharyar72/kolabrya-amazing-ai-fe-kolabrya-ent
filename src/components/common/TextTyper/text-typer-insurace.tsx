import { useState, useEffect } from "react";
import ReactMarkdown from 'react-markdown';
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";

interface TextTyperProps {
    text?: string;
    interval?: number;
    chatContainerRef?: React.RefObject<HTMLDivElement | null>;
    autoScroll?: boolean; // NEW: autoScroll prop
}

export default function TextTyperInsurace({
    text = "",
    interval = 1,
    chatContainerRef,
    autoScroll = true, // default true
}: TextTyperProps) {
    const [typedText, setTypedText] = useState<string>("");

    const typingRender = (
        text: string,
        updater: React.Dispatch<React.SetStateAction<string>>,
        interval: number
    ) => {
        let localTypingIndex = 0;
        let localTyping = "";
        if (text) {
            const printer = setInterval(() => {
                if (localTypingIndex < text.length) {
                    updater((localTyping += text[localTypingIndex]));
                    localTypingIndex += 1;
                } else {
                    clearInterval(printer);
                }
            }, interval);
        }
    };

    useEffect(() => {
        typingRender(text, setTypedText, interval);
    }, [text, interval]);

    useEffect(() => {
        if (autoScroll && chatContainerRef?.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [typedText, chatContainerRef, autoScroll]); // include autoScroll in dependencies

    return (
        <div className='prose'>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {typedText}
            </ReactMarkdown>
        </div>
    );
}
