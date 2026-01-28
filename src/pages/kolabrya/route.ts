import { FiFileText } from "react-icons/fi";
import { TbHeadphones } from "react-icons/tb";
import { LuUsers } from "react-icons/lu";
import { FiBookOpen } from "react-icons/fi";

export const routes = [
  {
    id: 'multi-llm',
    name: 'Multi LLM',
    icon: FiFileText,
    path: '/',
    
  },
 
  {
    id: 'audio-transcription',
    name: 'Audio Transcription',
    icon: TbHeadphones,
    path: '/audio-transcription-kolabrya'
  },

  // {
  //   id: 'interview',
  //   name: 'Interview',
  //   icon: LuUsers,
  //   path: '/interview'
  // },
  // {
  //   id: 'interview-library',
  //   name: 'Interview Library',
  //   icon: FiBookOpen,
  //   path: '/interview-library'
  // },
 
];