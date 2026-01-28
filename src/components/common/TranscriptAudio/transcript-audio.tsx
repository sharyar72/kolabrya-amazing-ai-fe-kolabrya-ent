import React, { useEffect, useRef, useState, useCallback } from 'react';
import DOMPurify from 'dompurify';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import colors from 'styles/color';

// Assuming these interfaces and helper functions are defined elsewhere
interface TranscriptEntry {
  text: string;
  start_timestamp: number | null;
  end_timestamp: number | null;
}

interface TranscriptAudioProps {
  userInput: string;
  alignedTranscript: { text: string; start_timestamp: number; end_timestamp: number }[];
  videoUrl: string;
  editLoading?: boolean;
  editValue?: string;
  isEdit?: boolean;
  updateTranscript?: () => void;
  editingValue?: (value: string) => void;
  closeEditing?: () => void;
  enableMedia?: boolean;
}

const cleanSpeakerTagGlobal = (htmlText: string) => {
  return htmlText.replace(/<strong>\s*\[([^\]]+)\]:<\/strong>/g, '');
};

const cleanWordTextGlobal = (htmlText: string) => {
  if (typeof document === 'undefined') {
    const tempText = htmlText.replace(/<[^>]+>/g, '');
    return tempText.trim();
  }
  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = cleanSpeakerTagGlobal(htmlText);
  return tempDiv.textContent?.trim() || '';
};

const TranscriptAudio: React.FC<TranscriptAudioProps> = ({
  editingValue,
  closeEditing,
  userInput,
  alignedTranscript,
  videoUrl,
  editLoading,
  editValue,
  isEdit,
  updateTranscript,
  enableMedia = true,
}) => {
  const [currentWordIndex, setCurrentWordIndex] = useState<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const transcriptContainerRef = useRef<HTMLDivElement | null>(null);
  const quillRef = useRef<ReactQuill | null>(null);
  const quillContainerRef = useRef<HTMLDivElement | null>(null);
  const [lastHighlightedQuillRange, setLastHighlightedQuillRange] = useState<{ index: number; length: number } | null>(null);

  // State for user editing cooldown
  const [isUserEditing, setIsUserEditing] = useState(false);
  const userEditTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const cleanWordText = useCallback(cleanWordTextGlobal, []);

  const renderHighlightedTranscript = useCallback(() => {
    const cleanHTML = DOMPurify.sanitize(userInput);
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = cleanHTML;
    let highlightedHTML = "";
    let alignedIdx = 0;
    const currentTime = videoRef.current?.currentTime || 0;
    tempDiv.childNodes.forEach((node) => {
      if (node.nodeType === 1 && node instanceof HTMLElement) {
        let paragraphHTML = node.innerHTML;
        const speakerMatch = paragraphHTML.match(/<strong>\s*\[([^\]]+)\]:<\/strong>/);
        let speakerHTML = "";
        if (speakerMatch) {
          speakerHTML = `<span style="font-weight: bold;">[${speakerMatch[1]}]:</span> `;
          paragraphHTML = paragraphHTML.replace(speakerMatch[0], "");
        }
        const words = paragraphHTML.split(/\s+/).filter(Boolean);
        const highlightedWords = words.map((word) => {
          const cleanW = cleanWordText(word).toLowerCase();
          if (!cleanW) return word;
          for (let i = alignedIdx; i < alignedTranscript.length; i++) {
            const alignedWordClean = cleanWordText(alignedTranscript[i].text).toLowerCase();
            if (alignedWordClean === cleanW) {
              alignedIdx = i + 1;
              if (
                alignedTranscript[i].start_timestamp !== null &&
                alignedTranscript[i].end_timestamp !== null &&
                alignedTranscript[i].start_timestamp <= currentTime &&
                alignedTranscript[i].end_timestamp >= currentTime
              ) {
                return `<span id="highlighted-word-${i}" style="background-color: #003864; font-weight: bold; color: #fff; padding: 2px">${word}</span>`;
              } else { return word; }
            }
          }
          return word;
        });
        highlightedHTML += `<p>${speakerHTML}${highlightedWords.join(" ")}</p>`;
      }
    });
    return highlightedHTML;
  }, [userInput, alignedTranscript, cleanWordText, videoRef]);

  const scrollToQuillPosition = useCallback((targetWordInfo: { index: number; length: number }) => {
    const quill = quillRef.current?.getEditor();
    const container = quillContainerRef.current;

    if (!quill || !container) return;

    try {
      const bounds = quill.getBounds(targetWordInfo.index, targetWordInfo.length);

      if (!bounds || bounds.height <= 0) {
        console.log("Scroll: Invalid bounds for scrolling:", bounds);
        return;
      }

      // ADDED: Defensive check against suspicious top scroll
      const suspiciousTopScrollCharThreshold = 50; // Min character index for top to be suspicious
      const suspiciousTopPixelThreshold = 10; // Max pixels from top for it to be suspicious
      if (bounds.top < suspiciousTopPixelThreshold && targetWordInfo.index > suspiciousTopScrollCharThreshold) {
        console.warn(`Scroll: Suspicious bounds.top (${bounds.top}px) for word at index ${targetWordInfo.index}. Skipping scroll.`);
        return;
      }

      const editorElement = container.querySelector('.ql-editor') as HTMLElement;
      if (!editorElement) {
        console.log("Scroll: Could not find .ql-editor element");
        return;
      }
      const desiredOffsetFromTop = 100;
      const targetScrollTop = bounds.top - desiredOffsetFromTop;
      const containerHeight = container.clientHeight;
      const maxScrollTop = Math.max(0, editorElement.scrollHeight - containerHeight);
      const newScrollTop = Math.max(0, Math.min(targetScrollTop, maxScrollTop));

      if (Math.abs(container.scrollTop - newScrollTop) > 5) {
        container.scrollTo({
          top: newScrollTop,
          behavior: 'smooth'
        });
      }
    } catch (error) {
      console.error("Scroll: Error in scrollToQuillPosition:", error);
    }
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      const currentTime = video.currentTime;
      const matchedIdx = alignedTranscript.findIndex(
        (entry) =>
          entry.start_timestamp !== null &&
          entry.end_timestamp !== null &&
          entry.start_timestamp <= currentTime &&
          entry.end_timestamp >= currentTime
      );

      if (isEdit) {
        const quill = quillRef.current?.getEditor();
        const container = quillContainerRef.current;
        if (!quill || !container) {
          return;
        }

        // Always try to clear the previous programmatic highlight if it exists
        if (lastHighlightedQuillRange) {
          quill.formatText(lastHighlightedQuillRange.index, lastHighlightedQuillRange.length, 'background', false);
          quill.formatText(lastHighlightedQuillRange.index, lastHighlightedQuillRange.length, 'bold', false);
          quill.formatText(lastHighlightedQuillRange.index, lastHighlightedQuillRange.length, 'color', 'inherit');
          setLastHighlightedQuillRange(null); // This will trigger effect re-run
        }

        // If user is actively editing or in cooldown, don't apply NEW highlights
        if (isUserEditing) {
          console.log("SYNC: User editing or in cooldown, deferring new highlight. Time:", currentTime);
          return;
        }

        if (matchedIdx === -1) {
          return;
        }

        const editorFullText = quill.getText().toLowerCase();
        let currentQuillSearchIndex = 0;
        let targetWordInfoInEditor: { index: number; length: number } | null = null;
        let consecutiveMissingWords = 0;
        const MAX_CONSECUTIVE_MISSING = 5; // Adjust as needed

        for (let i = 0; i <= matchedIdx; i++) {
          const alignedEntryText = alignedTranscript[i].text;
          const cleanedAlignedWord = cleanWordText(alignedEntryText).toLowerCase();

          if (!cleanedAlignedWord) continue;

          const searchText = editorFullText.substring(currentQuillSearchIndex);
          const indexOfWord = searchText.indexOf(cleanedAlignedWord);

          if (indexOfWord !== -1) {
            consecutiveMissingWords = 0;
            const absoluteIndex = currentQuillSearchIndex + indexOfWord;
            if (i === matchedIdx) {
              targetWordInfoInEditor = { index: absoluteIndex, length: cleanedAlignedWord.length };
            }
            currentQuillSearchIndex = absoluteIndex + cleanedAlignedWord.length;
          } else {
            consecutiveMissingWords++;
            if (consecutiveMissingWords >= MAX_CONSECUTIVE_MISSING) {
              currentQuillSearchIndex = 0; // Reset search to beginning
              consecutiveMissingWords = 0; // Reset counter

              // Attempt one more global search for the current word before giving up for this iteration
              const globalSearchIndexOfWord = editorFullText.indexOf(cleanedAlignedWord);
              if (globalSearchIndexOfWord !== -1) {
                if (i === matchedIdx) {
                  targetWordInfoInEditor = { index: globalSearchIndexOfWord, length: cleanedAlignedWord.length };
                }
                currentQuillSearchIndex = globalSearchIndexOfWord + cleanedAlignedWord.length;
              } else {
                // Word still not found even after global reset for this aligned entry
                // This might indicate a larger desync or the word truly isn't there
              }
            }
          }
        }

        if (targetWordInfoInEditor) {
          const { index, length } = targetWordInfoInEditor;
          quill.formatText(index, length, 'background', '#003864');
          quill.formatText(index, length, 'bold', true);
          quill.formatText(index, length, 'color', '#fff');
          setLastHighlightedQuillRange(targetWordInfoInEditor); // Will trigger effect re-run

          setTimeout(() => { // Scroll after a short delay
            if (targetWordInfoInEditor && !isUserEditing) { // Check isUserEditing again before scroll
              scrollToQuillPosition(targetWordInfoInEditor);
            }
          }, 50);
        }
      } else { // Not in edit mode
        setCurrentWordIndex(matchedIdx !== -1 ? matchedIdx : null);
      }
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    if (video.readyState >= 1) handleTimeUpdate();

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      if (userEditTimeoutRef.current) { // Cleanup timeout on unmount/re-run
        clearTimeout(userEditTimeoutRef.current);
      }
      // Cleanup for existing programmatic highlight if component unmounts or deps change
      if (isEdit && quillRef.current?.getEditor() && lastHighlightedQuillRange) {
        const quill = quillRef.current.getEditor();
        quill.formatText(lastHighlightedQuillRange.index, lastHighlightedQuillRange.length, 'background', false);
        quill.formatText(lastHighlightedQuillRange.index, lastHighlightedQuillRange.length, 'bold', false);
        quill.formatText(lastHighlightedQuillRange.index, lastHighlightedQuillRange.length, 'color', 'inherit');
      }
    };
  }, [
    alignedTranscript,
    isEdit,
    videoUrl,
    lastHighlightedQuillRange,
    cleanWordText,
    scrollToQuillPosition,
    isUserEditing // ADDED: isUserEditing as a dependency
  ]);

  useEffect(() => {
    if (!isEdit && currentWordIndex !== null && transcriptContainerRef.current) {
      requestAnimationFrame(() => {
        const wordElement = document.getElementById(`highlighted-word-${currentWordIndex}`);
        const container = transcriptContainerRef.current;
        if (wordElement && container) {
          const containerRect = container.getBoundingClientRect();
          const wordRect = wordElement.getBoundingClientRect();
          const desiredOffsetFromTop = 100;
          const wordAbsoluteOffsetInScrollableContent = (wordRect.top - containerRect.top) + container.scrollTop;
          const calculatedNewScrollTop = wordAbsoluteOffsetInScrollableContent - desiredOffsetFromTop;
          const maxScrollTop = container.scrollHeight - container.clientHeight;
          let newScrollTop = Math.max(0, Math.min(calculatedNewScrollTop, maxScrollTop));
          if (Math.abs(container.scrollTop - newScrollTop) > 1) {
            container.scrollTo({ top: newScrollTop, behavior: 'smooth' });
          }
        }
      });
    }
  }, [currentWordIndex, isEdit]);

  return (
  <div className="user-input-container px-2 sm:px-4 md:px-6 lg:px-10">
  {/* Sticky Video Header */}
  {enableMedia && (
  <div
    className="sticky top-0 z-50 bg-white pb-3 shadow-md rounded-md"
  >
    {videoUrl ? (
      <video
        ref={videoRef}
        controls
        className="w-full h-60 object-cover rounded-md"
        key={videoUrl}
      >
        <source src={videoUrl} type="video/mp4" />
        Your browser does not support the video element.
      </video>
    ) : (
      <p className="text-center text-sm text-gray-500 py-4">No video available.</p>
    )}
  </div>
  )}

  {isEdit ? (
    <div className="mt-6">
      {/* Action Buttons */}
      <div className="flex justify-end gap-2 mb-3">
        <button
          disabled={editLoading}
          className={`bg-[${colors?.button || '#007bff'}] hover:brightness-110 text-white py-1 px-4 text-sm rounded-md transition-all duration-150 disabled:opacity-50`}
          onClick={updateTranscript}
        >
          {editLoading ? "Saving..." : "Save"}
        </button>
        <button
          disabled={editLoading}
          className="bg-red-500 hover:bg-red-600 text-white py-1 px-4 text-sm rounded-md transition-all duration-150 disabled:opacity-50"
          onClick={closeEditing}
        >
          Close
        </button>
      </div>

      {/* Quill Editor */}
      <div
        ref={quillContainerRef}
        className="transcript-scroll-container hide-scrollbar"
        style={{
          height: enableMedia ? '220px' : 'calc(100vh - 200px)',
          overflowY: 'auto',
          padding: '10px',
          scrollBehavior: 'smooth',
          position: 'relative',
          border: '1px solid #ddd',
          borderRadius: '6px',
          backgroundColor: '#f9f9f9',
        }}
      >
        <ReactQuill
          ref={quillRef}
          theme="snow"
          value={editValue}
          onChange={(content, delta, source, editor) => {
            if (source === 'user') {
              setIsUserEditing(true);
              if (userEditTimeoutRef.current) {
                clearTimeout(userEditTimeoutRef.current);
              }
              userEditTimeoutRef.current = setTimeout(() => {
                setIsUserEditing(false);
                userEditTimeoutRef.current = null;
                console.log("SYNC: User editing cooldown finished.");
              }, 750);
            }
            editingValue?.(content);
          }}
          style={{ minHeight: enableMedia ? '200px' : 'calc(100vh - 220px)', backgroundColor: 'white', borderRadius: '6px' }}
          modules={{
            toolbar: [
              [{ header: [1, 2, 3, false] }],
              ['bold', 'italic', 'underline'],
              [{ list: 'ordered' }, { list: 'bullet' }],
              ['clean']
            ]
          }}
        />
      </div>
    </div>
  ) : (
    <div
      ref={transcriptContainerRef}
      className=" overflow-y-auto p-5 relative border border-gray-200 rounded-md bg-white"
      style={{ height: enableMedia ? '250px' : 'calc(100vh - 200px)' }}
    >
      <div dangerouslySetInnerHTML={{ __html: renderHighlightedTranscript() }} />
    </div>
  )}
</div>

  );
};

export default TranscriptAudio;