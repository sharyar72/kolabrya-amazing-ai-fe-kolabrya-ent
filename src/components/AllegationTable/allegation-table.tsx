import { Button, Input, Tooltip } from "@mui/material";
import React, { useEffect, useState } from "react";
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

interface Allegation {
  id: number;
  description: string;
  issues: string[];
  complainants: string[];
  respondents: string[];
  witnesses: string[];
}

interface AllegationState {
  sectionId: string;
  requestUuid: string;
  handleInputChange: (
    e: any,
    sectionId: string,
    requestUuid: string,
    formattedText: boolean
  ) => void;
  inputText?: string | null;
}

const inputStyle = {
  width: '100%',
  backgroundColor: '#F9FAFB',
  border: '1px solid #E5E7EB',
  borderRadius: '12px',
  padding: '10px 14px',
  fontSize: '14px',
  transition: 'all 0.2s',
  '&.Mui-focused': {
    borderColor: '#0090FF',
    backgroundColor: '#fff',
    boxShadow: '0 0 0 4px rgba(0, 144, 255, 0.1)'
  },
  '& .MuiInputBase-input': {
    padding: 0,
    '&::placeholder': {
      color: '#9CA3AF',
      opacity: 1
    }
  }
};

const AllegationEntryForm: React.FC<AllegationState> = ({
  sectionId,
  inputText,
  requestUuid,
  handleInputChange,
}) => {
  const parseAllegationText = (text: string) => {
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    const allegations: any[] = [];
    let current: any = null;

    lines.forEach((line) => {
      // Flexible match for "Allegation 1: Title"
      const allegationMatch = line.match(/^Allegation (\d+):?\s*(.*)/i);
      if (allegationMatch) {
        if (current) allegations.push(current);
        current = {
          id: Number(allegationMatch[1]),
          description: allegationMatch[2] || "",
          issues: [],
          complainants: [],
          respondents: [],
          witnesses: [],
        };
        return;
      }

      if (current) {
        // Flexible match for "Issue 1:", "Incident 1:", "Incident/issue 1:"
        const issueMatch = line.match(/^(?:Incident\/issue|Issue|Incident) \d+:?\s*(.*)/i);
        if (issueMatch) {
          current.issues.push(issueMatch[1].trim());
          return;
        }

        // Flexible match for Complainant(s), Respondent(s), Witness(es)
        const complainantMatch = line.match(/^Complainant(?:\(s\))?:?\s*(.*)/i);
        if (complainantMatch) {
          current.complainants = complainantMatch[1].split(", ").map(s => s.trim()).filter(Boolean);
          return;
        }

        const respondentMatch = line.match(/^Respondent(?:\(s\))?:?\s*(.*)/i);
        if (respondentMatch) {
          current.respondents = respondentMatch[1].split(", ").map(s => s.trim()).filter(Boolean);
          return;
        }

        const witnessMatch = line.match(/^Witness(?:\(s\))?:?\s*(.*)/i);
        if (witnessMatch) {
          current.witnesses = witnessMatch[1].split(", ").map(s => s.trim()).filter(Boolean);
          return;
        }
      }
    });

    if (current) allegations.push(current);

    // Final pass to ensure all fields have at least one empty string if empty
    const parsedData = allegations.map(aug => ({
      ...aug,
      issues: aug.issues.length ? aug.issues : [""],
      complainants: aug.complainants.length ? aug.complainants : [""],
      respondents: aug.respondents.length ? aug.respondents : [""],
      witnesses: aug.witnesses.length ? aug.witnesses : [""],
    }));

    return parsedData.length ? parsedData : [
      {
        id: 1,
        description: "",
        issues: [""],
        complainants: [""],
        respondents: [""],
        witnesses: [""],
      },
    ];
  };

  const [allegations, setAllegations] = useState<Allegation[]>(() =>
    inputText?.trim()
      ? parseAllegationText(inputText)
      : [
        {
          id: Date.now(),
          description: "",
          issues: [""],
          complainants: [""],
          respondents: [""],
          witnesses: [""],
        },
      ]
  );

  const lastSentFormattedRef = React.useRef<string>("");

  const formatAllegation = (a: Allegation, index: number) =>
    `Allegation ${index + 1}: ${a.description}\n` +
    a.issues.map((x, i) => `Issue ${i + 1}: ${x}`).join("\n") +
    "\n" +
    `Complainant: ${a.complainants.join(", ")}\n` +
    `Respondent: ${a.respondents.join(", ")}\n` +
    `Witness: ${a.witnesses.join(", ")}`;

  // Sync internal state if inputText changes from outside (e.g. AI data loads or external update)
  useEffect(() => {
    if (inputText && inputText.trim()) {
      if (inputText.trim() !== lastSentFormattedRef.current.trim()) {
        const parsed = parseAllegationText(inputText);
        if (parsed.length > 0) {
          // Check if parsed reflects what we already have locally to avoid resetting focus
          const currentFormatted = allegations.map(formatAllegation).join("\n\n");
          if (inputText.trim() !== currentFormatted.trim()) {
            setAllegations(parsed);
          }
        }
      }
    }
  }, [inputText]);

  useEffect(() => {
    const formatted = allegations.map(formatAllegation).join("\n\n");
    if (formatted !== lastSentFormattedRef.current) {
      lastSentFormattedRef.current = formatted;
      handleInputChange(formatted, sectionId, requestUuid, true);
    }
  }, [allegations]);

  const handleFieldChange = (
    type: keyof Omit<Allegation, "id" | "description">,
    aIndex: number,
    fIndex: number,
    value: string
  ) => {
    setAllegations((prev) => {
      const newAllegations = [...prev];
      const targetAllegation = { ...newAllegations[aIndex] };
      const newFields = [...(targetAllegation[type] as string[])];
      newFields[fIndex] = value;
      (targetAllegation[type] as string[]) = newFields;
      newAllegations[aIndex] = targetAllegation;
      return newAllegations;
    });
  };

  const addField = (
    type: keyof Omit<Allegation, "id" | "description">,
    index: number
  ) => {
    setAllegations((prev) => {
      const newAllegations = [...prev];
      const targetAllegation = { ...newAllegations[index] };
      const newFields = [...(targetAllegation[type] as string[]), ""];
      (targetAllegation[type] as string[]) = newFields;
      newAllegations[index] = targetAllegation;
      return newAllegations;
    });
  };

  const removeField = (
    type: keyof Omit<Allegation, "id" | "description">,
    aIndex: number,
    fIndex: number
  ) => {
    setAllegations((prev) => {
      const newAllegations = [...prev];
      const targetAllegation = { ...newAllegations[aIndex] };
      const newFields = (targetAllegation[type] as string[]).filter(
        (_, i) => i !== fIndex
      );
      (targetAllegation[type] as string[]) = newFields;
      newAllegations[aIndex] = targetAllegation;
      return newAllegations;
    });
  };

  const addAllegation = () => {
    setAllegations((p) => [
      ...p,
      {
        id: Date.now(),
        description: "",
        issues: [""],
        complainants: [""],
        respondents: [""],
        witnesses: [""],
      },
    ]);
  };

  const removeAllegation = (index: number) => {
    setAllegations((p) => p.filter((_, i) => i !== index));
  };

  const labels = {
    issues: {
      label: "Issue/Incident/Occurrence",
      placeholder:
        "Briefly describe the issue or enter issue title",
    },
    complainants: {
      label: "Complainant",
      placeholder:
        "Enter Complainant Name",
    },
    respondents: {
      label: "Respondent/Subject",
      placeholder:
        "Enter Respondent Name",
    },
    witnesses: {
      label: "Witness",
      placeholder: "Enter Witness Name",
    },
  };


  return (
    <div className="space-y-6">
      <div className="space-y-6">
        {allegations.map((a, index) => (
          <div
            key={a.id}
            className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm ring-1 ring-gray-900/5"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900 border-l-4 border-blue-500 pl-3">
                Allegation {index + 1}
              </h3>

              {allegations.length > 1 && (
                <Tooltip title="Remove Allegation">
                  <button
                    className="text-gray-400 hover:text-red-500 transition-colors p-1"
                    onClick={() => removeAllegation(index)}
                  >
                    <DeleteOutlineIcon fontSize="medium" />
                  </button>
                </Tooltip>
              )}
            </div>

            {/* Description */}
            <div className="mb-6">
              <label className="block text-[13px] font-semibold text-[#1F2937] mb-1.5">
                Allegation Title
              </label>
              <Input
                multiline
                disableUnderline
                sx={inputStyle}
                placeholder="Enter Allegation Title (e.g., Workplace Misconduct)"
                value={a.description}
                onChange={(e) => {
                  const val = e.target.value;
                  setAllegations((prev) => {
                    const newAllegations = [...prev];
                    newAllegations[index] = { ...newAllegations[index], description: val };
                    return newAllegations;
                  });
                }}
              />
            </div>

            {/* Dynamic Fields */}
            <div className="space-y-6">
              {(
                ["issues", "complainants", "respondents", "witnesses"] as Array<
                  keyof Omit<Allegation, "id" | "description">
                >
              ).map((type) => (
                <div key={type} className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-[13px] font-semibold text-[#1F2937]">
                      {labels[type].label}
                    </label>
                    <button
                      type="button"
                      onClick={() => addField(type, index)}
                      className="text-[#0090FF] hover:bg-blue-50 p-1.5 rounded-full transition-colors"
                    >
                      <AddCircleOutlineIcon fontSize="small" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    {(a[type] as string[]).map((field, fIndex) => (
                      <div className="flex items-center gap-3" key={fIndex}>
                        <Input
                          multiline
                          disableUnderline
                          sx={inputStyle}
                          placeholder={labels[type].placeholder}
                          value={field}
                          onChange={(e) =>
                            handleFieldChange(type, index, fIndex, e.target.value)
                          }
                        />

                        {a[type].length > 1 && (
                          <button
                            className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
                            onClick={() => removeField(type, index, fIndex)}
                          >
                            <RemoveCircleOutlineIcon fontSize="small" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Button
        fullWidth
        variant="outlined"
        onClick={addAllegation}
        startIcon={<AddCircleOutlineIcon />}
        sx={{
          border: '1.5px dashed #E5E7EB',
          borderRadius: '12px',
          padding: '12px',
          color: '#6B7280',
          fontSize: '14px',
          fontWeight: 600,
          textTransform: 'none',
          '&:hover': {
            border: '1.5px dashed #0090FF',
            backgroundColor: '#F0F9FF',
            color: '#0090FF'
          }
        }}
      >
        Add Another Allegation
      </Button>
    </div>
  );
};

export default AllegationEntryForm;
