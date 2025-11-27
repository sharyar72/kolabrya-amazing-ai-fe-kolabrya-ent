
import { Input } from "@mui/material";
import React, { useEffect, useState } from "react";

interface Allegation {
  id: number;
  description: string;
  issues: string[];
  complainants: string[];
  respondents: string[];
  witnesses: string[];
}
interface AllegationState {
  sectionId: string,
  requestUuid: string,
  handleInputChange: (e: any, sectionId: any, requestUuid: any, formattedText: boolean) => void,
  inputText?: string | null;
}

const AllegationEntryForm: React.FC<AllegationState> = ({ sectionId, inputText, requestUuid, handleInputChange }) => {
  const parseAllegationText = (text: string) => {


    const lines = text.split("\n").map(line => line.trim()).filter(line => line);
    const allegations: any[] = [];
    let currentAllegation: any = null;

    lines.forEach(line => {
        if (line.startsWith("Allegation")) {
            if (currentAllegation) {
                allegations.push(currentAllegation);
            }
            const match = line.match(/Allegation (\d+):\s*(.*)/);
            if (match) {
                currentAllegation = {
                    id: Number(match[1]),
                    description: match[2] || "",  // Empty description bhi allow ho
                    issues: [],
                    complainants: [],
                    respondents: [],
                    witnesses: []
                };
            }
        } else if (currentAllegation) {
            if (line.startsWith("Issue")) {
                const match = line.match(/Issue \d+: (.+)/);
                if (match) {
                    currentAllegation.issues.push(match[1]);
                }
            } else if (line.startsWith("Complainant:")) {
                currentAllegation.complainants = line.replace("Complainant:", "").trim().split(", ").filter(Boolean);
            } else if (line.startsWith("Respondent:")) {
                currentAllegation.respondents = line.replace("Respondent:", "").trim().split(", ").filter(Boolean);
            } else if (line.startsWith("Witness:")) {
                currentAllegation.witnesses = line.replace("Witness:", "").trim().split(", ").filter(Boolean);
            }
        }
    });

    if (currentAllegation) {
        allegations.push(currentAllegation);
    }

    return allegations;
};

  const [allegations, setAllegations] = useState<Allegation[]>(
    inputText?.length ? parseAllegationText(inputText) :
      [{
        id: 1,
        description: "",
        issues: [""],
        complainants: [""],
        respondents: [""],
        witnesses: [""],
      }],
  );

  const handleAllegationChange = (index: number, value: string) => {
    setAllegations((prev) => {
      const updated = [...prev];
      updated[index].description = value;
      return updated;
    });
  };

  const handleFieldChange = (
    type: keyof Omit<Allegation, "id" | "description">,
    allegationIndex: number,
    fieldIndex: number,
    value: string
  ) => {
    setAllegations((prev) => {
      const updated = [...prev];
      if (Array.isArray(updated[allegationIndex][type])) {
        (updated[allegationIndex][type] as string[])[fieldIndex] = value;
      }
      return updated;
    });
  };

  const addField = (type: keyof Omit<Allegation, "id" | "description">, index: number) => {
    setAllegations((prev) => {
      const updated = [...prev];
      if (Array.isArray(updated[index][type])) {
        (updated[index][type] as string[]).push("");
      }
      return updated;
    });
  };

  const removeField = (type: keyof Omit<Allegation, "id" | "description">, allegationIndex: number, fieldIndex: number) => {
    setAllegations((prev) => {
      const updated = [...prev];
      if (Array.isArray(updated[allegationIndex][type])) {
        updated[allegationIndex][type] = (updated[allegationIndex][type] as string[]).filter((_, i) => i !== fieldIndex);
      }
      return updated;
    });
  };

  const addAllegation = () => {
    setAllegations((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        description: "",
        issues: [""],
        complainants: [""],
        respondents: [""],
        witnesses: [""],
      },
    ]);
  };

  const removeAllegation = (index: number) => {
    setAllegations((prev) => prev.filter((_, i) => i !== index));
  };

  useEffect(() => {
    const formattedText = allegations.map(formatAllegation).join("\n\n")

    handleInputChange(formattedText, sectionId, requestUuid, true)

  }, [allegations]);

  const formatAllegation = (allegation: Allegation) => {
    return `Allegation ${allegation.id}: ${allegation.description}\n` +
      allegation.issues.map((issue, i) => `Issue ${i + 1}: ${issue}`).join("\n") + "\n" +
      `Complainant: ${allegation.complainants.join(", ")}\n` +
      `Respondent: ${allegation.respondents.join(", ")}\n` +
      `Witness: ${allegation.witnesses.join(", ")}`;
  };









  const handleInputPlaceholderAndLabel = (label: string) => {
    switch (label) {
      case "issues":
        return {
          label: "Issue/Incident/Occurrence",
          placeholder: "Briefly describe the issue or enter issue title (brief one line)"
        }
      case "complainants":
        return {
          label: "Complainant",
          placeholder: "Enter Complainant’s Name (Must Match Uploaded Documents)"
        }
      case "respondents":
        return {
          label: "Respondent/Subject",
          placeholder: "Enter Respondent/Subject’s Name (Must Match Uploaded Documents)"
        }
      case "witnesses":
        return {
          label: "Witness",
          placeholder: "Enter Witness’s Name (Must Match Uploaded Documents)"
        }
      default:
        return {
          label: "Label",
          placeholder: "Placeholder"
        }
    }
  }


  return (
    <div className="space-y-4">
      {allegations.map((allegation, index) => (
        <div key={allegation.id} className="border rounded-lg p-4 shadow-sm bg-white">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-medium">Allegation {index + 1}</h3>
            {allegations.length > 1 && (
              <button
                className="text-sm text-red-500 hover:text-red-700"
                onClick={() => removeAllegation(index)}
              >
                ✖ Remove
              </button>
            )}
          </div>

          <Input
            multiline
            type="text"
            className="w-full border rounded-md px-3 py-2 text-sm focus:ring focus:ring-blue-200"
            placeholder="Enter Allegation Title (e.g., Workplace Misconduct)"
            value={allegation.description}
            onChange={(e) => handleAllegationChange(index, e.target.value)}
          />

          {(["issues", "complainants", "respondents", "witnesses"] as (keyof Omit<Allegation, "id" | "description">)[]).map((type) => (
            <div key={type} className="mt-3">
              <label className="text-xs font-medium text-gray-600">{handleInputPlaceholderAndLabel(type).label}</label>
              {Array.isArray(allegation[type]) &&
                (allegation[type] as string[]).map((item, i) => (
                  <div key={i} className="flex items-center gap-2 mt-1">
                    <Input
                      type="text"
                      multiline
                      className="w-full border rounded-md px-3 py-1 text-sm focus:ring focus:ring-blue-200"
                      placeholder={handleInputPlaceholderAndLabel(type).placeholder}
                      value={item}
                      onChange={(e) => handleFieldChange(type, index, i, e.target.value)}
                    />
                    {allegation[type].length > 1 && (
                      <button
                        className="text-xs text-red-500 hover:text-red-700"
                        onClick={() => removeField(type, index, i)}
                      >
                        ✖
                      </button>
                    )}
                  </div>
                ))}
              <button className="text-xs text-blue-500 hover:text-blue-700 mt-1" onClick={() => addField(type, index)}>
                + Add {type}
              </button>
            </div>
          ))}
        </div>
      ))}

      <button className="w-full bg-blue-600 text-white text-sm px-4 py-2 rounded-md shadow-md hover:bg-blue-700" onClick={addAllegation}>
        + Add Allegation
      </button>
    </div>

  );
};

export default AllegationEntryForm;
