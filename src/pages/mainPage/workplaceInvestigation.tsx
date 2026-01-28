import CommonModal from 'components/common/Modal/common-modal';
import React from 'react'
import colors from 'styles/color';
interface WorkPlaceInvestigationPopupProps{
    addCase : ()=>void;
    onclose : ()=>void;
}
const WorkPlaceInvestigationPopup : React.FC<WorkPlaceInvestigationPopupProps> = ({addCase,onclose}) => {
  return (
    <CommonModal heading='Add Case' onClose={onclose}>
    <div>
      <p>Select Either "Workplace Investigation" or "Law (All practice areas)" to begin your case</p>
    <div className='h-[40vh] flex justify-center gap-2 items-center'>
         <button onClick={()=>{
          onclose()
          addCase();
          
         }} className={`bg-[${colors.button}] text-white px-5 p-2 rounded-full`}>Investigation</button>
         <button disabled className={`bg-slate-500 text-white px-5 p-2 rounded-full`}>Litigation/Law</button>
      </div>
    </div>
    </CommonModal>
  )
}

export default WorkPlaceInvestigationPopup
