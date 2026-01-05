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
      if (line.startsWith("Allegation")) {
        if (current) allegations.push(current);
        const match = line.match(/Allegation (\d+):\s*(.*)/);
        if (match) {
          current = {
            id: Number(match[1]),
            description: match[2] || "",
            issues: [],
            complainants: [],
            respondents: [],
            witnesses: [],
          };
        }
      } else if (current) {
        if (line.startsWith("Issue")) {
          const m = line.match(/Issue \d+: (.+)/);
          if (m) current.issues.push(m[1]);
        } else if (line.startsWith("Complainant:")) {
          current.complainants = line.replace("Complainant:", "").trim().split(", ");
        } else if (line.startsWith("Respondent:")) {
          current.respondents = line.replace("Respondent:", "").trim().split(", ");
        } else if (line.startsWith("Witness:")) {
          current.witnesses = line.replace("Witness:", "").trim().split(", ");
        }
      }
    });

    if (current) allegations.push(current);
    return allegations;
  };

  const [allegations, setAllegations] = useState<Allegation[]>(
    inputText?.length
      ? parseAllegationText(inputText)
      : [
          {
            id: 1,
            description: "",
            issues: [""],
            complainants: [""],
            respondents: [""],
            witnesses: [""],
          },
        ]
  );

  const formatAllegation = (a: Allegation) =>
    `Allegation ${a.id}: ${a.description}\n` +
    a.issues.map((x, i) => `Issue ${i + 1}: ${x}`).join("\n") +
    "\n" +
    `Complainant: ${a.complainants.join(", ")}\n` +
    `Respondent: ${a.respondents.join(", ")}\n` +
    `Witness: ${a.witnesses.join(", ")}`;

  useEffect(() => {
    const formatted = allegations.map(formatAllegation).join("\n\n");
    handleInputChange(formatted, sectionId, requestUuid, true);
  }, [allegations]);

  const handleFieldChange = (
    type: keyof Omit<Allegation, "id" | "description">,
    aIndex: number,
    fIndex: number,
    value: string
  ) => {
    setAllegations((prev) => {
      const copy = [...prev];
      (copy[aIndex][type] as string[])[fIndex] = value;
      return copy;
    });
  };

  const addField = (
    type: keyof Omit<Allegation, "id" | "description">,
    index: number
  ) => {
    setAllegations((prev) => {
      const copy = [...prev];
      (copy[index][type] as string[]).push("");
      return copy;
    });
  };

  const removeField = (
    type: keyof Omit<Allegation, "id" | "description">,
    aIndex: number,
    fIndex: number
  ) => {
    setAllegations((prev) => {
      const copy = [...prev];
      copy[aIndex][type] = (copy[aIndex][type] as string[]).filter(
        (_, i) => i !== fIndex
      );
      return copy;
    });
  };

  const addAllegation = () => {
    setAllegations((p) => [
      ...p,
      {
        id: p.length + 1,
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
        "Briefly describe the issue or enter issue title (brief one line)",
    },
    complainants: {
      label: "Complainant",
      placeholder:
        "Enter Complainant’s Name (Must Match Uploaded Documents)",
    },
    respondents: {
      label: "Respondent/Subject",
      placeholder:
        "Enter Respondent/Subject’s Name (Must Match Uploaded Documents)",
    },
    witnesses: {
      label: "Witness",
      placeholder: "Enter Witness’s Name (Must Match Uploaded Documents)",
    },
  };

  return (
    <div className="space-y-5">
      <div className="">
        {allegations.map((a, index) => (
          <div
            key={a.id}
            className=" border border-gray-200 rounded-xl p-5 shadow-sm  w-full"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800 col-span-2">
                Allegation {index + 1}
              </h3>

              {allegations.length > 1 && (
                <button
                  className="text-red-500 text-sm hover:underline"
                  onClick={() => removeAllegation(index)}
                >
                  Remove
                </button>
              )}
            </div>

            {/* Description */}
            <Input
              multiline
              className="w-full bg-white border rounded-md px-3 py-2 mt-3 text-sm shadow-sm"
              placeholder="Enter Allegation Title (e.g., Workplace Misconduct)"
              value={a.description}
              onChange={(e) => {
                const val = e.target.value;
                setAllegations((prev) => {
                  const copy = [...prev];
                  copy[index].description = val;
                  return copy;
                });
              }}
            />

            {/* Dynamic Fields */}
            {(
              ["issues", "complainants", "respondents", "witnesses"] as Array<
                keyof Omit<Allegation, "id" | "description">
              >
            ).map((type) => (
              <div key={type} className="mt-4">
                <label className="text-sm font-medium text-gray-700">
                  {labels[type].label}
                </label>

                {(a[type] as string[]).map((field, fIndex) => (
                  <div className="flex gap-2 mt-2" key={fIndex}>
                    <Input
                      multiline
                      className="w-full bg-white border rounded-md px-3 py-2 text-sm shadow-sm"
                      placeholder={labels[type].placeholder}
                      value={field}
                      onChange={(e) =>
                        handleFieldChange(type, index, fIndex, e.target.value)
                      }
                    />

                    {a[type].length > 1 && (
                      <button
                        className="text-red-500 text-xs hover:underline"
                        onClick={() => removeField(type, index, fIndex)}
                      >
                        ✖
                      </button>
                    )}
                  </div>
                ))}

                <button
                  className="text-blue-600 text-xs mt-1 hover:underline"
                  onClick={() => addField(type, index)}
                >
                  + Add {labels[type].label}
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>

      <button
        onClick={addAllegation}
        className="w-full bg-blue-600 text-white py-2 rounded-md shadow hover:bg-blue-700 text-sm"
      >
        + Add Allegation
      </button>
    </div>
  );
};

export default AllegationEntryForm;
