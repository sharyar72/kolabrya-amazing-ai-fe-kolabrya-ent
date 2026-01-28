import Loader from 'components/common/Loader/loader';
import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { FaMinus, FaPlus } from 'react-icons/fa';
import { FaArrowLeftLong } from 'react-icons/fa6';
import { toast } from 'react-toastify';
import { HttpService } from 'services/httpservice';
import { RoomService } from 'services/roomservice';



const formatDateForInput = (dateStr: string | undefined | null): string => {
  if (!dateStr) return '';
  // Handles MM/DD/YYYY format
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    const [month, day, year] = parts;

    const paddedMonth = month.padStart(2, '0');
    const paddedDay = day.padStart(2, '0');
    return `${year}-${paddedMonth}-${paddedDay}`;
  }

  // Handle YYYY-MM-DD already
  if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return dateStr;
  }

  return ''; // Return empty string for unhandled formats
};

interface InputProps {
  label?: string;
  name: string;
  type: string;
  value: string | number;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  className?: string;
  error?: boolean;
  helperText?: string;
}

// Placeholder for the Input component
const Input: React.FC<InputProps> = ({ label, name, type, value, onChange, placeholder, className, error, helperText }) => (
  <div>
    {label && <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
    <input
      id={name}
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={className}
    />
    {error && helperText && <p className="text-red-500 text-xs mt-1">{helperText}</p>}
  </div>
);

// Interface for InputLabel component props
interface InputLabelProps {
  children: React.ReactNode;
  [key: string]: any; // To allow other props
}

// Placeholder for Material-UI InputLabel
const InputLabel: React.FC<InputLabelProps> = ({ children, ...props }) => (
  <label {...props} className="block text-sm font-medium text-gray-700 mb-1">
    {children}
  </label>
);

export interface Field {
  key: string;
  label: string;
  type: string;
  options?: string[];
  multiple?: boolean;
  required?: boolean;
}

const fallbackFields: Field[] = [
  { key: 'caseName', label: 'Case Name', type: 'text', required: true },
  { key: 'plaintiffFirstName', label: 'Plaintiff First Name', type: 'text', required: true },
  { key: 'plaintiffLastName', label: 'Plaintiff Last Name', type: 'text', required: true },
  { key: 'plaintiffDOB', label: 'Plaintiff Date of Birth', type: 'date', required: true },
  { key: 'insuredDefendant', label: 'Insured Defendant Name', type: 'text', required: true },
  { key: 'dateOfLoss', label: 'Date of Loss', type: 'date', required: true },
  { key: 'isLiabilityInDispute', label: 'Is Liability in Dispute:', type: 'radio', options: ['Yes', 'No'], required: true },
  { key: 'primaryAttorneyEmail', label: 'Primary Attorney’s Email (Assigned to Case)', type: 'email', required: true },
  { key: 'additionalEmails', label: 'Additional Email(s) to Receive Summaries', type: 'email', multiple: true },
];

interface InsuranceFormProps {
  onClose: () => void;
  singleCaseData?: Record<string, any>;
  getCaseData: () => void;
  emptyData: () => void;
}

const InsuranceForm: React.FC<InsuranceFormProps> = ({ onClose, singleCaseData, getCaseData, emptyData }) => {
  const isEditMode = !!(singleCaseData && Object.keys(singleCaseData).length > 0);

  // State to hold the current form data
  const [formData, setFormData] = useState<Record<string, any>>({
    additionalEmails: [''],
    primaryAttorneyEmail: '', // Initialize as empty string as it's a single input visually
  });

  // State to hold the initial form data for comparison in edit mode
  const [initialFormData, setInitialFormData] = useState<Record<string, any> | null>(null);

  const [caseUuid, setCaseUuid] = useState<string | null>(null);
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [formLoading, setFormLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchFields = async () => {
      setLoading(true);
      try {
        const response = await RoomService.GetInsuranceFormPrompts();
        const raw = response?.data?.body;
        if (Array.isArray(raw) && raw.length > 0) {
          const receivedFields: Field[] = raw.map(item => ({
            key: String(item.key),
            label: String(item.label),
            type: String(item.type),
            options: Array.isArray(item.options) ? item.options.map(String) : undefined,
            multiple: Boolean(item.multiple),
            required: Boolean(item.required),
          }));
          setFields(receivedFields);
        } else {
          setFields(fallbackFields);
        }
      } catch (error) {
        console.error('Error fetching form prompts:', error);
        setFields(fallbackFields);
      }
      setLoading(false);
    };

    fetchFields();
  }, []);

  useEffect(() => {
    if (isEditMode && singleCaseData) {
      const {
        caseUuid,
        caseName,
        plaintiffFirstName,
        plaintiffLastName,
        plaintiffDOB,
        dateOfLoss,
        insuredDefendant,
        liabilityDispute, // Assuming this maps to isLiabilityInDispute
        primaryAttorneyEmail,
        additionalEmails,
        incomeLoss,
        housekeepingRequired,
        futureCareNeeded,
        outOfPocketExpenses
      } = singleCaseData;

      setCaseUuid(caseUuid);

      let parsedAdditionalEmails: string[] = [''];
      try {
        const emails = JSON.parse(additionalEmails || '[]');
        if (Array.isArray(emails) && emails.length > 0) {
          parsedAdditionalEmails = emails;
        }
      } catch (e) {
        console.error("Could not parse additionalEmails from singleCaseData", e);
      }

      let parsedPrimaryAttorneyEmail: string = '';
      try {
        const emails = JSON.parse(primaryAttorneyEmail || '[]');
        if (Array.isArray(emails) && emails.length > 0) {
          parsedPrimaryAttorneyEmail = emails[0] || '';
        }
      } catch (e) {
        console.error("Could not parse primaryAttorneyEmail from singleCaseData", e);
      }

      const populatedData: Record<string, any> = {
        caseName: caseName || '',
        plaintiffFirstName: plaintiffFirstName || '',
        plaintiffLastName: plaintiffLastName || '',
        plaintiffDOB: formatDateForInput(plaintiffDOB), // Format date for input
        insuredDefendant: insuredDefendant || '',
        dateOfLoss: formatDateForInput(dateOfLoss), // Format date for input
        liabilityDispute: liabilityDispute, // Map to 'isLiabilityInDispute'
        primaryAttorneyEmail: parsedPrimaryAttorneyEmail,
        incomeLoss: incomeLoss,
        housekeepingRequired: housekeepingRequired,
        outOfPocketExpenses: outOfPocketExpenses,
        futureCareNeeded: futureCareNeeded,

        additionalEmails: parsedAdditionalEmails,
      };

      setFormData(populatedData);
      setInitialFormData(populatedData); // Store initial data for comparison
    }
  }, [singleCaseData, isEditMode]);

  const handleChange = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors(prev => ({ ...prev, [key]: '' }));
    }
  };

  const addEmail = () => {
    const current = Array.isArray(formData.additionalEmails) ? formData.additionalEmails : [''];
    setFormData(prev => ({ ...prev, additionalEmails: [...current, ''] }));
  };

  const removeEmail = (index: number) => {
    const current = Array.isArray(formData.additionalEmails) ? [...formData.additionalEmails] : [];
    if (current.length > 1) {
      current.splice(index, 1);
      setFormData(prev => ({ ...prev, additionalEmails: current }));
    }
  };

  const updateEmail = (index: number, value: string) => {
    const current = Array.isArray(formData.additionalEmails) ? [...formData.additionalEmails] : [''];
    current[index] = value;
    setFormData(prev => ({ ...prev, additionalEmails: current }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    fields.forEach((field) => {
      const value = formData[field.key];
      if (field.required) {
        if (value == null || value === '' || (Array.isArray(value) && value.every((v) => !v))) {
          newErrors[field.key] = `${field.label} is required.`;
        }
      }
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      setFormLoading(true);
      try {
        if (isEditMode && initialFormData) {
          // --- EDIT LOGIC ---
          const changedFields: Record<string, any> = {};

          Object.keys(formData).forEach(key => {
            const currentValue = formData[key];
            const initialValue = initialFormData[key];

            if (key === 'isLiabilityInDispute') {
              if (currentValue !== initialValue) {
                changedFields[key] = currentValue;
              }
              return;
            }

            if (Array.isArray(currentValue) && Array.isArray(initialValue)) {
              if (JSON.stringify(currentValue) !== JSON.stringify(initialValue)) {
                changedFields[key] = currentValue;
              }
            } else if (currentValue !== initialValue) {
              changedFields[key] = currentValue;
            }
          });

          if (Object.keys(changedFields).length > 0) {
            if (changedFields.primaryAttorneyEmail !== undefined) {
              changedFields.primaryAttorneyEmail = [changedFields.primaryAttorneyEmail].filter(email => email);
            }
            if (changedFields.additionalEmails !== undefined) {
              changedFields.additionalEmails = changedFields.additionalEmails.filter((email: string) => email);
            }

            const updatePayload = { ...changedFields };
            const response = await HttpService.CoreApiPost(`inc-case/update/${caseUuid}`, updatePayload);
            toast.success(response?.data?.body?.message || "Case updated successfully");
            getCaseData();
          } else {
            toast.success("No changes detected. Case not updated.");
            getCaseData();
          }
        } else {
          // --- CREATE LOGIC ---
          const payload = {
            ...formData,
            primaryAttorneyEmail: [formData.primaryAttorneyEmail].filter(email => email),
            additionalEmails: (formData.additionalEmails || []).filter((email: string) => email),
          };

          await HttpService.CoreApiPost('inc-case/create', payload);
          toast.success("Case created successfully");
          setFormData({ additionalEmails: [''], primaryAttorneyEmail: '' });
          getCaseData();
        }

        setFormLoading(false);
        onClose();

      } catch (error: any) {
        const action = isEditMode ? 'updating' : 'creating';
        toast.error(error?.response?.data?.message || `An error occurred while ${action} the case.`);
        setFormLoading(false);
      }
    } else {
      const firstKey = Object.keys(newErrors)[0];
      const el = document.getElementsByName(firstKey)[0] as HTMLElement | undefined;
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
    }
  };


  if (loading) return <Loader />;

  return (
    <div className="flex flex-col p-4 bg-gray-50 min-h-screen">
      {/* Replaced FaArrowLeftLong with inline SVG */}
      <svg onClick={onClose} className="cursor-pointer text-gray-600 mb-4" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 12H5"></path>
        <path d="M12 19L5 12L12 5"></path>
      </svg>
      <main className="flex-grow flex items-center justify-center">
        <div className="w-full max-w-4xl rounded-lg shadow-lg bg-white">
          <div className="p-6 sm:p-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">
              {isEditMode ? 'Edit Case' : 'Open New Case'}
            </h2>

            <form onSubmit={handleSubmit} noValidate>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-8">
                {fields.map((field) => {
                  const { key, label, type, required, options, multiple } = field;
                  const errorMessage = errors[key];

                  const colSpan = ['plaintiffFirstName', 'plaintiffLastName', 'plaintiffDOB'].includes(key)
                    ? 'md:col-span-1'
                    : 'md:col-span-3';
                  if (type === 'radio') {
                    return (
                      <div key={key} className={colSpan}>
                        <div className="flex flex-col gap-2 space-x-6 h-full">
                          <span className={`font-medium text-sm ${errorMessage ? 'text-red-500' : 'text-gray-700'}`}>
                            {label} {required && '*'}
                          </span>
                          <div className="flex items-center gap-5 !ml-0">
                            {options?.map((opt, index) => {
                              const radioValue = opt === 'Yes' ? 1 : opt === 'No' ? 0 : undefined;
                              return (
                                <label key={`${key}-${index}`} className="flex items-center cursor-pointer">
                                  <input
                                    name={key}
                                    type="radio"
                                    value={radioValue }
                                    checked={formData[key] === radioValue}
                                    onClick={() => {
                                      if (formData[key] === radioValue) {
                                        // If the currently selected radio is clicked again, deselect it
                                        handleChange(key, null);
                                      } else {
                                        // Otherwise, select the new one
                                        handleChange(key, radioValue);
                                      }
                                    }}
                                    readOnly // This prevents the default browser behavior and allows your onClick to manage state
                                    className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                                  />
                                  <span className="ml-2 text-gray-700">{opt}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                        {errorMessage && <p className="text-red-500 text-xs mt-1">{errorMessage}</p>}
                      </div>
                    );
                  }


                  if (multiple && key === 'additionalEmails') {
                    const emailArray: string[] = Array.isArray(formData.additionalEmails) ? formData.additionalEmails : [''];
                    return (
                      <div key={key} className={colSpan}>
                        <InputLabel>{label} {required && "*"}</InputLabel>
                        {emailArray.map((email, idx) => (
                          <div key={idx} className="relative mb-3">
                            <Input
                              name={`${key}-${idx}`}
                              type="email"
                              placeholder={`${label} ${idx + 1}`}
                              value={email}
                              onChange={(e: ChangeEvent<HTMLInputElement>) => updateEmail(idx, e.target.value)}
                              className={`w-full px-3 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-offset-1 ${errorMessage && !email ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                            />
                            {emailArray.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeEmail(idx)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-600 h-7 w-7 rounded-full flex items-center justify-center"
                                aria-label="Remove email"
                              >
                                {/* Replaced FaMinus with inline SVG */}
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 12H6"></path>
                                </svg>
                              </button>
                            )}
                          </div>
                        ))}
                        {errorMessage && <p className="text-red-500 text-xs mt-1">{errorMessage}</p>}
                      </div>
                    );
                  }

                  return (
                    <div key={key} className={colSpan}>
                      <Input
                        name={key}
                        label={`${label} ${required && '*'}`}
                        type={type}
                        placeholder={label}
                        value={formData[key] || ''}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => handleChange(key, e.target.value)}
                        className={`w-full px-3 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-offset-1 ${errorMessage ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                        error={!!errorMessage}
                        helperText={errorMessage}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-center mt-4 md:col-span-3">
                <button
                  type="button"
                  onClick={addEmail}
                  className="text-blue-600 bg-blue-50 hover:bg-blue-100 h-9 w-9 rounded-full flex items-center justify-center transition-colors"
                  aria-label="Add another email"
                >
                  {/* Replaced FaPlus with inline SVG */}
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m0 0H6"></path>
                  </svg>
                </button>
              </div>

              <div className="flex justify-center pt-8">
                <button
                  disabled={formLoading}
                  type="submit"
                  className="w-full md:w-auto px-16 py-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 transition-all duration-300 ease-in-out"
                >
                  {formLoading ? (isEditMode ? 'Updating...' : 'Creating...') : (isEditMode ? 'Update Case' : 'Create Case')}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default InsuranceForm;
