import { useState, useEffect } from "react";
import ReactMarkdown from 'react-markdown';
import rehypeRaw from "rehype-raw";

interface TextTyperProps {
  text?: string;
  interval?: number;
  chatContainerRef?: React.RefObject<HTMLDivElement | null>;
  autoScroll?: boolean; // NEW: autoScroll prop
}

export default function TextTyper({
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
    <div>
      <ReactMarkdown rehypePlugins={[rehypeRaw]}>
        {typedText
          ?.replace(/#{1,6}\s*(.*?)(?=\n\n|\n\n-)/g, "<b>$1</b>")
          .replace(/\n{2,}-/g, '<br /><br /><span style="margin-right: 8px; color: #333;">&#8226;</span>')
          .replace(/\n\*(?!\*)/g, '<br /><br /><span style="margin-right: 8px; color: #333;">&#8226;</span>')
          .replace(/\n{2,}/g, "<br /><br />")
          .replace(/\^([^\^]+)\^/g, "<sup>$1</sup>")
          .replace(/---/g, '<hr style="height:2px; background-color:black; margin:12px 0;" />')
        }
      </ReactMarkdown>
    </div>
  );
}
