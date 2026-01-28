import React, { useState, useRef, useEffect } from "react";
import { socket } from "pages/common/socket";
import { UserService } from "services/userservice";
import { toast } from "react-toastify";
import { PiRecordFill, PiWaveformBold } from "react-icons/pi";
import { FaCircle } from "react-icons/fa";
import { HiOutlineSpeakerWave } from "react-icons/hi2";
import colors from "styles/color";

interface AiAudioRecorderProps {
  gettingQuestion: (e: React.ChangeEvent<HTMLTextAreaElement> | string) => void;
}

const AiAudioRecorder: React.FC<AiAudioRecorderProps> = ({ gettingQuestion }) => {
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioChunksRef = useRef<Float32Array[]>([]);
  const [audioPayload, setAudioPayload] = useState("");
  const [base64File, setBase64File] = useState("");
  const [audioLoader, setAudioLoader] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [speakingLoader, setSpeakingLoader] = useState(false)
  const sizeChecking  = Number(process.env.REACT_MAX_PAY_LOAD_SIZE || 3.0)
  const isButton = process.env.REACT_SPEAKING_FINISH_BUTTON
  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);


      audioContextRef.current = audioContext;
      audioChunksRef.current = [];
      let silenceStartTime: number | null = null;
      const silenceThreshold = 0.01; // Define silence level
      const silenceDurationLimit = 2000; // 2 seconds

      processor.onaudioprocess = (event) => {
        const channelData = event.inputBuffer.getChannelData(0);

        // Calculate average amplitude
        const avgAmplitude =
          channelData.reduce((sum, value) => sum + Math.abs(value), 0) / channelData.length;

        if (avgAmplitude < silenceThreshold) {
          if (silenceStartTime === null) {
            silenceStartTime = Date.now();
          } else if (Date.now() - silenceStartTime > silenceDurationLimit) {
            // Stop recording if silence exceeds limit
            handleStopRecording();
          }
        } else {
          silenceStartTime = null; // Reset silence timer if there's sound
        }

        // Store audio data
        audioChunksRef.current.push(new Float32Array(channelData));
      };

      source.connect(processor);
      processor.connect(audioContext.destination);

      setIsRecording(true);

    } catch (error) {
      console.error("Error starting recording:", error);
      // alert("Microphone access is required to start recording.");
    }
  };

  const handleStopRecording = async () => {
    try {
      setIsRecording(false);

      const audioContext = audioContextRef.current;
      if (!audioContext) {
        console.error("Audio context not found.");
        return;
      }

      audioContext.close();

      // Convert audio chunks to WAV
      const wavBlob = createWAVBlob(audioChunksRef.current, audioContext.sampleRate);

      // Convert WAV Blob to Base64
      const base64WAV = await blobToBase64(wavBlob);

      // Emit Base64 WAV via socket
      const base64Content = base64WAV.split(",")[1];
      setBase64File(base64Content);

      const sizeInMB = calculateBase64AudioSizeInMB(base64Content);


      if (sizeInMB < sizeChecking) {
        socket.emit("3v3nt", {
          data: base64Content,
          socketId: socket.id,
          token: UserService.GetAccessToken(),
        });
        setAudioLoader(true);
      } else {

        toast.error("Audio file is too large");
      }

    } catch (error) {
      console.error("Error stopping recording:", error);
    }
  };

  const calculateBase64AudioSizeInMB = (base64String: string): number => {
    const base64Content = base64String.split(",")[1] || base64String;
    const padding = (base64Content.match(/=/g) || []).length;
    const base64Length = base64Content.length;

    const sizeInBytes = (base64Length * 3) / 4 - padding;
    const sizeInMB = sizeInBytes / (1024 * 1024);

    return sizeInMB;
  };

  const createWAVBlob = (audioData: Float32Array[], sampleRate: number): Blob => {
    const bufferLength = audioData.reduce((sum, chunk) => sum + chunk.length, 0);
    const buffer = new Float32Array(bufferLength);
    let offset = 0;

    for (const chunk of audioData) {
      buffer.set(chunk, offset);
      offset += chunk.length;
    }

    const wavData = encodeWAV(buffer, sampleRate);
    return new Blob([wavData], { type: "audio/wav" });
  };

  const encodeWAV = (samples: Float32Array, sampleRate: number): ArrayBuffer => {
    const bytesPerSample = 2;
    const blockAlign = bytesPerSample;
    const dataSize = samples.length * bytesPerSample;

    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    writeString(view, 0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeString(view, 8, "WAVE");

    writeString(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bytesPerSample * 8, true);

    writeString(view, 36, "data");
    view.setUint32(40, dataSize, true);

    floatTo16BitPCM(view, 44, samples);

    return buffer;
  };

  const writeString = (view: DataView, offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  const floatTo16BitPCM = (view: DataView, offset: number, input: Float32Array) => {
    for (let i = 0; i < input.length; i++, offset += 2) {
      const s = Math.max(-1, Math.min(1, input[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
  };

  const blobToBase64 = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

  useEffect(() => {
    // Connect socket only once
    const connectSocket = () => {
      if (!socket.connected) {
        socket.connect();
      }
      socket.emit("ConnectSocket", { event: "realtime-audio", socketId: socket.id });
    };

    const handleDnlnk = (payload: any) => {
      setAudioPayload(payload?.chunk || "");
      gettingQuestion(payload?.transcript || "");
      setAudioLoader(false); // Stop loading after receiving audio
      setIsRecording(false); // Stop recording after processing
      setSpeakingLoader(true)
    };

    // Handle socket errors and disconnections
    const handleSocketError = (error: Error) => {
      console.error("Socket connection error:", error);
      setAudioLoader(false); // Stop loader on connection error
      toast.error("Unable to proceed, please try again.");
    };

    const handleReconnectError = (error: Error) => {
      console.error("Socket reconnect error:", error);
      setAudioLoader(false); // Stop loader on reconnect error
      toast.error("Unable to proceed, please try again.");
    };

    // Connect to socket and set up event listeners
    connectSocket();
    socket.on("dnlnk", handleDnlnk);
    socket.on("connect_error", handleSocketError);  // Listen for connect error
    socket.on("reconnect_error", handleReconnectError);  // Listen for reconnect error

    // Cleanup: Disconnect socket and remove event listeners when the component unmounts
    return () => {
      socket.off("dnlnk", handleDnlnk);
      socket.off("connect_error", handleSocketError);  // Remove connect error listener
      socket.off("reconnect_error", handleReconnectError);  // Remove reconnect error listener
      socket.disconnect();
    };
  }, []);

  const handleStopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setSpeakingLoader(false)// Reset to the start of the audio
    }
  };
  useEffect(() => {
    const runningAudioPayload = async () => {
      if (audioPayload) {
        const audio = new Audio(`data:audio/wav;base64,${audioPayload}`);
        audioRef.current = audio; // Store the audio reference

        // Event listener to stop the loader once the audio has finished playing
        audio.addEventListener('ended', () => {
          setSpeakingLoader(false); // Stop loader when audio finishes
        });

        await audio.play();
      }
    };

    runningAudioPayload();

    // Cleanup: pause audio if the component is unmounted
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [audioPayload]);


  return (
    <div className="w-full flex flex-col items-center gap-2">
      {isRecording ? (
        <>
          <p className="text-center text-[12px] font-medium text-gray-600">
            Kolabrya is Listening
          </p>
          <div className="animate-pulse p-2 rounded-full bg-red-100 flex justify-center items-center">
            <FaCircle className="text-red-700 text-3xl" />
          </div>
          {isButton ?  <button
            type="button"
            disabled={audioLoader}
            onClick={handleStopRecording}
            className="flex items-center gap-1 mt-2 px-3 py-1 bg-red-500 text-white text-[12px] rounded-md hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <PiRecordFill className="text-white text-lg" /> Finish Speaking
          </button> : null }
        
        </>
      ) : audioLoader ? (
        <>
          <p className="text-center text-[12px] font-medium text-gray-600">
            Kolabrya is Generating
          </p>
          <div className="animate-spin p-2 rounded-full bg-red-100 flex justify-center items-center">
            <PiWaveformBold className="text-red-700 text-2xl" />
          </div>
        </>
      ) :
        speakingLoader ?
        <>
        <div className="flex items-center justify-center">
          <div className={`animate-pulse p-2 rounded-full bg-[${colors.secondary}] flex justify-center items-center`}>
            <div className={`bg-gradient-to-r from-white via-[${colors.secondary}] to-white text-white text-xl p-3 rounded-full`}>
              <HiOutlineSpeakerWave className="text-white text-xl animate-pulse" />
            </div>
          </div>
        </div>
        <p className={`text-[${colors.secondary}] text-sm font-semibold mt-2`}>Kolabrya is Speaking</p>
      </>
      

          : (
            <>

              <p className="text-center text-[12px] font-medium text-gray-600">
                Talk to Kolabrya <br /> to create a detailed prompt
              </p>
              <button
                type="button"
                disabled={audioLoader}
                onClick={handleStartRecording}
                className={`px-4 py-2 bg-[${colors.secondary}] text-white text-[12px] rounded-full hover:bg-[#002f5a] disabled:bg-gray-300 disabled:cursor-not-allowed`}
              >
                <PiWaveformBold className="text-white text-2xl" />
              </button>
            </>



          )
      }
      {
        audioPayload && !isRecording && speakingLoader && (
          <button
            type="button"
            onClick={handleStopAudio}
            className="mt-1 px-3 py-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs font-medium rounded-full shadow-sm transform transition-all duration-300 hover:bg-gradient-to-r hover:from-blue-600 hover:to-blue-700 hover:scale-105 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-300"
          >
            Stop Kolabrya
          </button>

        )
      }
    </div >
  );
};

export default AiAudioRecorder;
