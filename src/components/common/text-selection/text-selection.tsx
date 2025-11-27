import { useEffect, useState, useRef } from 'react';

const useTextSelection = () => {
  const [selectedText, setSelectedText] = useState<string>('');
  const [popupPosition, setPopupPosition] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const [isPopupVisible, setPopupVisible] = useState<boolean>(false);
  const popupRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection();
      if (selection && selection.toString().length > 0) {
        setSelectedText(selection.toString());

        // Get position of the selected text
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();

        // Ensure the popup is rendered to get its height
        if (popupRef.current) {
          const popupHeight = popupRef.current.offsetHeight;



          // Calculate position above the selected text
          setPopupPosition({
            top: rect.top + window.scrollY - popupHeight - 8, // Adjust to be above the text (with a small margin)
            left: rect.left + window.scrollX,
          });
          setPopupVisible(true);
        }
      } else {
        setSelectedText('');
        setPopupVisible(false);
      }
    };

    // Add the selection change event listener
    document.addEventListener('selectionchange', handleSelectionChange);

    // Cleanup the event listener when the component unmounts
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, []);

  useEffect(() => {
    if (isPopupVisible) {
      const timeoutId = setTimeout(() => {
        setPopupVisible(false);
      }, 3000);

      return () => clearTimeout(timeoutId); // Cleanup the timeout
    }
  }, [isPopupVisible]);

  return { selectedText, popupPosition, isPopupVisible, popupRef };
};

export default useTextSelection;
