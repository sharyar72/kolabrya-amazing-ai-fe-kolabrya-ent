import { useEffect, useState } from 'react';
import {
  Box,
  Button
} from '@mui/material';
import Select from 'react-select';
import { GoLaw } from 'react-icons/go';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';
import {
  clearAllJurisdictionData,
  setCountry,
  setJurisdiction,
  setJurisdictionType,
  setPracticeArea,
  updateCombinedSummary
} from 'store/slices/jurdistion_law';
import { setUserGotItFalse } from 'store/slices/popup';

interface LegalAiAssitantProp {
  lawOption: any;
}

// Capitalize each word (e.g., "united states" => "United States")
const capitalize = (str: string) =>
  str
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');

const LegalAIAssistant: React.FC<LegalAiAssitantProp> = ({ lawOption }) => {
  const dispatch = useAppDispatch();
  const {
    country,
    jurisdictionType,
    jurisdiction,
    practiceArea,
    combinedSummary
  } = useAppSelector((state: any) => state?.jurisdiction);

  const [response, setResponse] = useState('');

  const currentCountryData = lawOption?.countries?.find(
    (c: any) => c.name.toLowerCase() === country?.toLowerCase()
  );

  const handleGotIt = () => {
    dispatch(setUserGotItFalse());
  };

  const getJurisdictionOptions = () => {
    const options = currentCountryData?.type?.length
      ? currentCountryData.type.map((t: string) => ({
        value: capitalize(t),
        label: capitalize(t)
      }))
      : [{ value: 'Federal', label: 'Federal' }];

    const isUS = country?.toLowerCase() === 'united states';
    const shouldAddStateOrProvince = currentCountryData?.stateName?.length > 0;

    const alreadyIncludes =
      currentCountryData?.type?.includes('State') ||
      currentCountryData?.type?.includes('Province');

    if (shouldAddStateOrProvince && !alreadyIncludes) {
      options.push({
        value: 'State',
        label: isUS ? 'State' : 'Province'
      });
    }

    return options;
  };

  // Update summary string when any field changes
  useEffect(() => {
    const isStateOrProvince =
      jurisdictionType === 'State' || jurisdictionType === 'Province';
    const isReady = (country || jurisdictionType || (isStateOrProvince ? jurisdiction : true) || practiceArea);

    if (isReady) {
      dispatch(updateCombinedSummary());
    }
  }, [country, jurisdictionType, jurisdiction, practiceArea, dispatch]);

  const handleSubmit = () => {
    setResponse(
      `Response based on ${practiceArea} law in ${jurisdictionType} ${jurisdiction}, ${country}:\n\n[Generated Legal Analysis Here]`
    );
  };

  return (
    <Box className="px-3 py-2" display="flex" flexDirection="column" alignItems="center">
      <Box width="100%" display="flex" flexDirection="column" gap={1}>
        <div className="flex items-center gap-3 mb-3">
          <GoLaw className="h-5 w-5 " />
          <span className="text-sm font-medium ">Jurisdiction</span>
        </div>

        {/* Country Buttons */}
        {lawOption?.countries?.map((c: any) => {
          const isSelected = country?.toLowerCase() === c.name.toLowerCase();

          return (
            <Button
              key={c.name}
              onClick={() => {
                dispatch(clearAllJurisdictionData());
                dispatch(setCountry(c.name.charAt(0).toUpperCase() + c.name.slice(1).toLowerCase())); // ✅ Capitalized first letter only
                setResponse('');
              }}
              variant={isSelected ? 'contained' : 'outlined'}
              size="small"
              sx={{
                textTransform: 'none',
                fontWeight: 500,
                border: '1px solid #e0e0e0',
                bgcolor: isSelected ? '#0f172a' : 'transparent',
                color: isSelected ? '#fff' : 'inherit',
                '&:hover': {
                  bgcolor: isSelected ? '#f5f5f5' : '#0f172a',
                  color: isSelected ? '#0f172a' : '#fff',
                  border: '1px solid #e0e0e0',
                }
              }}
            >
              {c.name.charAt(0).toUpperCase() + c.name.slice(1).toLowerCase()}
            </Button>

          );
        })}

        {country && (
          <>
            {/* Jurisdiction Type */}
            <div className="mt-2">
              <label className="text-sm mb-1 block ">Jurisdiction Level</label>
              <Select
                menuPlacement="top"
                options={getJurisdictionOptions()}
                value={
                  jurisdictionType
                    ? getJurisdictionOptions().find((opt: any) => opt.value === jurisdictionType)
                    : null
                }
                onChange={(selected: any) => {
                  dispatch(setJurisdictionType(selected?.value));
                  dispatch(setJurisdiction(''));
                }}
                className=" !text-sm !text-slate-500"
              />
            </div>

            {/* State/Province Jurisdiction */}
            {(jurisdictionType === 'State' || jurisdictionType === 'Province') &&
              currentCountryData?.stateName?.length > 0 && (
                <div className="mt-3">
                  <label className="text-sm mb-1 block ">
                    {country.toLowerCase() === 'united states' ? 'Select State' : 'Select Province'}
                  </label>
                  <Select
                    menuPlacement="top"
                    options={currentCountryData.stateName.map((s: string) => ({
                      value: s,
                      label: capitalize(s)
                    }))}
                    className=" !text-sm !text-slate-500"
                    value={
                      jurisdiction
                        ? { value: jurisdiction, label: capitalize(jurisdiction) }
                        : null
                    }
                    onChange={(selected: any) =>
                      dispatch(setJurisdiction(selected?.label || selected?.value))
                    }
                  />
                </div>
              )}

            {/* Practice Area */}
            <div className="mt-3">
              <label className="text-sm mb-1 block ">Practice Area</label>
              <Select
                menuPlacement="top"
                options={lawOption?.practiceArea?.map((area: string) => ({
                  value: area,
                  label: capitalize(area)
                }))}
                className="!mb-2 !text-sm !text-slate-500"
                value={
                  practiceArea
                    ? { value: practiceArea, label: capitalize(practiceArea) }
                    : null
                }
                onChange={(selected: any) =>
                  dispatch(setPracticeArea(selected?.label || selected?.value))
                }
              />
            </div>

            {/* History (coming soon) */}
            <div className="mt-3 border-t border-gray-200 rounded-md p-3">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium ">History (Coming Soon)</label>
              </div>
            </div>
          </>
        )}
      </Box>
    </Box>
  );
};

export default LegalAIAssistant;
