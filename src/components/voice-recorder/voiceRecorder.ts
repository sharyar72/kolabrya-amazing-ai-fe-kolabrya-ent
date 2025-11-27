import { useState, useEffect, useRef } from 'react';
import { HttpService } from 'services/httpservice';

const useAudioRecorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState<string>('');
  const [audioBlob, setAudioBlob] = useState<Blob | undefined>(undefined);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [recordQuestion, setRecordQuestion] = useState('');
  const [voiceLoading, setVoiceLoading] = useState(false);

  useEffect(() => {
    if (isRecording) {
      startRecording();
    } else if (mediaRecorderRef.current) {
      stopRecording();
    }

    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, [isRecording]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mediaRecorderRef.current) {
        mediaRecorderRef.current = new MediaRecorder(stream);
      }

      mediaRecorderRef.current.ondataavailable = event => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.start();
    
    } catch (error) {
      console.error('Error accessing microphone', error);
    }
  };

  const sendingAudio = async (audioBlob: Blob) => {
    setVoiceLoading(true);
    const formData = new FormData();
    formData.append("audioFile", audioBlob);
    formData.append('analysis', 'true');

    try {
      const response = await HttpService.CoreApiPost('voice/g7h8i9', formData);
  
      setRecordQuestion(response?.data?.body?.text);
    } catch (error) {
      console.error(error);
    } finally {
      setVoiceLoading(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.onstop = () => {
        if (audioChunksRef.current.length > 0) {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/mp3' });
          const audioUrl = URL.createObjectURL(audioBlob);
          setAudioURL(audioUrl);
          setAudioBlob(audioBlob);
          audioChunksRef.current = [];
          sendingAudio(audioBlob);
        } else {
          console.warn('No audio chunks were recorded.');
        }
      };
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  

  const recordAudio = (value: boolean) => {
    setIsRecording(value);
  };

  return {
    isRecording,
    audioURL,
    audioBlob,
    recordAudio,
    mediaRecorderRef,
    audioChunksRef,
    recordQuestion,
    voiceLoading,
    stopRecording,
    startRecording
  };
};

export default useAudioRecorder;
