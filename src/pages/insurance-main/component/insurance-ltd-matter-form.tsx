import { InputLabel } from '@mui/material';
import Loader from 'components/common/Loader/loader';
import Input from 'components/form/Input';
import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { FaMinus, FaPlus } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { HttpService } from 'services/httpservice';
import { RoomService } from 'services/roomservice';

// --- HELPER FUNCTIONS & INTERFACES ---

const formatDateForInput = (dateStr: string | undefined | null): string => {
    if (!dateStr) return '';
    if (dateStr.includes('/')) {
        const parts = dateStr.split('/');
        if (parts.length === 3) {
            const [month, day, year] = parts;
            return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        }
    }
    if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
        return dateStr.split('T')[0];
    }
    return '';
};

export interface Field {
    key: string;
    label: string;
    type: string;
    
    options?: string[];
    multiple?: boolean;
    required?: boolean;
    conditional?: {
        when: string;
        fields: Field[];
    };
}

const fallbackFields: Field[] = [
    { key: 'caseName', label: 'Case Name', type: 'text', required: true },
    { key: 'plaintiffFirstName', label: 'Plaintiff/Applicant First Name', type: 'text', required: true },
    { key: 'plaintiffLastName', label: 'Plaintiff/Applicant Last Name', type: 'text', required: true },
    { key: 'plaintiffDOB', label: 'Plaintiff/Applicant Date of Birth', type: 'date', required: true },
    { key: 'insuredDefendant', label: 'Insured Defendant/Respondent Name', type: 'text', required: true },
    { key: 'dateOfLoss', label: 'Date of Loss', type: 'date', required: true },
    { key: 'liabilityDispute', label: 'Is Liability in Dispute', type: 'radio', options: ['Yes', 'No'], required: false },
    { key: 'incomeLoss', label: 'Is there income loss?', type: 'radio', options: ['Yes', 'No'], required: false },
    { key: 'housekeepingRequired', label: 'Is housekeeping required?', type: 'radio', options: ['Yes', 'No'], required: false },
    { key: 'futureCareNeeded', label: 'Is future care needed (attending treatment)?', type: 'radio', options: ['Yes', 'No'], required: false },
    { key: 'outOfPocketExpenses', label: 'Are there out-of-pocket expenses?', type: 'radio', options: ['Yes', 'No'], required: false },
    {
        key: 'previousAccident', label: 'Was there a previous accident?', type: 'radio', options: ['Yes', 'No'], required: false,
        conditional: {
            when: 'Yes',
            fields: [{ key: 'previousAccidentDate', label: 'Date of Previous Accident', type: 'date', required: true }]
        }
    },
    {
        key: 'subsequentAccident', label: 'Was there a subsequent accident?', type: 'radio', options: ['Yes', 'No'], required: false,
        conditional: {
            when: 'Yes',
            fields: [{ key: 'subsequentAccidentDate', label: 'Date of Subsequent Accident', type: 'date', required: true }]
        }
    },
    { key: 'primaryAttorneyEmail', label: 'Primary Attorney’s Email', type: 'email', required: true },
    { key: 'additionalEmails', label: 'Additional Emails to Receive Summaries', type: 'email', multiple: true, required: false }
];

interface InsuranceLTDFormProps {
    onClose: () => void;
    singleCaseData?: Record<string, any>;
    getCaseData: () => void;
    emptyData: any;
    requestUuid: string;
}

const InsuranceLTDForm: React.FC<InsuranceLTDFormProps> = ({ onClose, singleCaseData, getCaseData, emptyData, requestUuid }) => {
    const isEditMode = !!(singleCaseData && Object.keys(singleCaseData).length > 0);
    const [formData, setFormData] = useState<Record<string, any>>({
        additionalEmails: [""],
        ...(isEditMode
            ? { caseTypeUuid: singleCaseData?.caseTypeUuid }
            : { caseType: requestUuid }),
    });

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
                const response = await RoomService.GetInsuranceLTDFormPrompts();
                const raw = response?.data?.body;

                const parseFields = (items: any[]): Field[] => {
                    return items.map(item => ({
                        key: String(item.key || item),
                        label: String(item.label),
                        type: String(item.type),
                        options: Array.isArray(item.options) ? item.options.map(String) : undefined,
                        multiple: Boolean(item.multiple),
                        required: Boolean(item.required),
                        conditional: item.conditional ? {
                            when: item.conditional.when,
                            fields: parseFields(item.conditional.fields || [])
                        } : undefined,
                    }));
                };

                if (Array.isArray(raw) && raw.length > 0) {
                    setFields(parseFields(raw));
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
        if (isEditMode && singleCaseData && fields.length > 0) {
            setCaseUuid(singleCaseData.caseUuid);
            const populatedData: Record<string, any> = {};

            const populateFields = (fieldList: Field[]) => {
                fieldList.forEach(field => {
                    let value = singleCaseData[field.key];

                    if (value !== undefined && value !== null) {
                        if (field.type === 'date') {
                            populatedData[field.key] = formatDateForInput(value);
                        } else if (field.multiple && field.type === 'email') {
                            try {
                                const parsedEmails = JSON.parse(value || '[]');
                                populatedData[field.key] = Array.isArray(parsedEmails) && parsedEmails.length > 0 ? parsedEmails : [''];
                            } catch {
                                populatedData[field.key] = [''];
                            }
                        } else if (field.type === 'radio') {
                            populatedData[field.key] = value === 0 ? 0 : value == 1 ? 1 : null;
                        } else {
                            populatedData[field.key] = value;
                        }
                    } else {
                        if (field.type === 'radio') {
                            populatedData[field.key] = null;
                        } else if (field.multiple) {
                            populatedData[field.key] = [''];
                        } else {
                            populatedData[field.key] = null;
                        }
                    }

                    // 🔑 Recursively handle conditional fields too
                    if (field.conditional) {
                        populateFields(field.conditional.fields);
                    }
                });
            };

            populateFields(fields);

            // Special handling for primaryAttorneyEmail
            if (singleCaseData?.primaryAttorneyEmail) {
                try {
                    const primaryEmail = JSON.parse(singleCaseData.primaryAttorneyEmail || '[]')[0] || '';
                    populatedData.primaryAttorneyEmail = primaryEmail;
                } catch {
                    populatedData.primaryAttorneyEmail = '';
                }
            }

            setFormData(populatedData);
            setInitialFormData(populatedData);
        }
    }, [singleCaseData, isEditMode, fields]);

    const handleChange = (key: string, value: any) => {
        const updatedFormData = { ...formData, [key]: value };
        const fieldDef = fields.flatMap(f => [f, ...(f.conditional?.fields || [])]).find(f => f.key === key);

        if (fieldDef?.conditional) {
            const conditionValue = fieldDef.conditional.when === 'Yes' ? 1 : 0;
            if (value !== conditionValue) {
                fieldDef.conditional.fields.forEach(condField => {
                    delete updatedFormData[condField.key];
                });
            }
        }

        setFormData(updatedFormData);
        if (errors[key]) {
            setErrors(prev => ({ ...prev, [key]: '' }));
        }
    };

    const addEmail = () => {
        setFormData(prev => ({ ...prev, additionalEmails: [...(prev.additionalEmails || []), ''] }));
    };
    const removeEmail = (index: number) => {
        const emails = [...formData.additionalEmails];
        if (emails.length > 1) {
            emails.splice(index, 1);
            setFormData(prev => ({ ...prev, additionalEmails: emails }));
        }
    };
    const updateEmail = (index: number, value: string) => {
        const emails = [...formData.additionalEmails];
        emails[index] = value;
        setFormData(prev => ({ ...prev, additionalEmails: emails }));
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const newErrors: Record<string, string> = {};

        const validateFields = (fieldsToValidate: Field[]) => {
            fieldsToValidate.forEach((field) => {
                const value = formData[field.key];
                if (field.required && (value === null || value === '' || value === undefined)) {
                    newErrors[field.key] = `${field.label} is required.`;
                }
                if (field.conditional) {
                    const conditionValue = field.conditional.when === 'Yes' ? 1 : 0;
                    if (formData[field.key] === conditionValue) {
                        validateFields(field.conditional.fields);
                    }
                }
            });
        };

        validateFields(fields);
        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
            const firstKey = Object.keys(newErrors)[0];
            const el = document.getElementsByName(firstKey)[0];
            el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el?.focus();
            return;
        }

        setFormLoading(true);
        try {
            const submissionData: any = {
                ...formData,
                ...(isEditMode ? { caseTypeUuid: singleCaseData?.caseTypeUuid } : {}),
            };

            if (submissionData.primaryAttorneyEmail) {
                submissionData.primaryAttorneyEmail = [submissionData.primaryAttorneyEmail];
            }
            if (submissionData.additionalEmails) {
                submissionData.additionalEmails = submissionData.additionalEmails.filter((email: string) => email);
            }

            if (isEditMode) {
                await HttpService.CoreApiPost(`inc-case/update/${caseUuid}`, submissionData);
                toast.success("Case updated successfully");
            } else {
                await HttpService.CoreApiPost('inc-case/create', submissionData);
                toast.success("Case created successfully");
            }
            getCaseData();
            onClose();
        } catch (error: any) {
            const action = isEditMode ? 'updating' : 'creating';
            toast.error(error?.response?.data?.message || `An error occurred while ${action} the case.`);
        } finally {
            setFormLoading(false);
        }
    };

    const renderField = (field: Field) => {
        const { key, label, type, required, options, multiple } = field;
        const errorMessage = errors[key];
        const colSpan = ['plaintiffFirstName', 'plaintiffLastName', 'plaintiffDOB'].includes(key) ? 'md:col-span-1' : 'md:col-span-3';
        
        switch (type) {
            case 'radio':
                return (
                    <div key={key} className={colSpan}>
                        <div className="flex flex-col gap-2">
                            <span
                                className={`font-medium text-sm ${errorMessage ? "text-red-500" : "text-gray-700"
                                    }`}
                            >
                                {label} {required && "*"}
                            </span>
                            <div className="flex items-center gap-5">
                                {options?.map((opt) => {
                                    const radioValue = opt === "Yes" ? 1 : 0;
                                    return (
                                        <label
                                            key={`${key}-${opt}`}
                                            className="flex items-center cursor-pointer"
                                        >
                                            <input
                                                name={key}
                                                type="radio"
                                                value={radioValue}
                                                checked={formData[key] === radioValue}
                                                onClick={() =>
                                                    handleChange(
                                                        key,
                                                        formData[key] === radioValue ? null : radioValue
                                                    )
                                                }
                                                className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                                                readOnly // ✅ to avoid React controlled warning
                                            />
                                            <span className="ml-2 text-gray-700">{opt}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>
                        {errorMessage?.length && (
                            <p className="text-red-500 text-xs mt-1">{errorMessage}</p>
                        )}
                    </div>

                );

            case 'email':
                if (multiple) {
                    return (
                        <div key={key} className={colSpan}>
                            <InputLabel>{label} {required && "*"}</InputLabel>
                            {(formData.additionalEmails || ['']).map((email: string, idx: number) => (
                                <div key={idx} className="relative mb-3">
                                    <Input
                                        name={`${key}-${idx}`}
                                        type="email"
                                        placeholder={`${label} ${idx + 1}`}
                                        value={email}
                                        onChange={(e: ChangeEvent<HTMLInputElement>) => updateEmail(idx, e.target.value)}
                                        className="w-full px-3 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-offset-1 border-gray-300 focus:ring-blue-500"
                                    />
                                    {formData.additionalEmails.length > 1 && (
                                        <button type="button" onClick={() => removeEmail(idx)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-600">
                                            <FaMinus />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    );
                }
            default:
                return (
                    <div key={key} className={colSpan}>
                        <Input
                            name={key}
                            label={`${label} ${required ? '*' : ''}`}
                            type={type}
                            placeholder={label}
                            value={formData[key] || ''}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => handleChange(key, e.target.value)}
                            className={`w-full px-3 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-offset-1 ${errorMessage ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                            errorMsg={errorMessage}
                        />
                         
                    </div>
                );
        }
    };

    if (loading) return <Loader />;

    return (
        <div className="flex flex-col p-4 bg-gray-50 min-h-screen">
            <button onClick={onClose} className="self-start text-gray-600 mb-4 p-2 rounded-full hover:bg-gray-200">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 12H5"></path><path d="M12 19L5 12L12 5"></path>
                </svg>
            </button>
            <main className="flex-grow flex items-center justify-center">
                <div className="w-full max-w-4xl rounded-lg shadow-lg bg-white">
                    <div className="p-6 sm:p-10">
                        <h2 className="text-3xl font-bold text-gray-900 mb-8">{isEditMode ? 'Edit LTD Matter Case' : 'Open LTD Matter Case'}</h2>
                        <form onSubmit={handleSubmit} noValidate>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-8">
                                {fields.map((field) => (
                                    <React.Fragment key={field.key}>
                                        {renderField(field)}
                                        {field.conditional && formData[field.key] === (field.conditional.when === 'Yes' ? 1 : 0) &&
                                            field.conditional.fields.map(renderField)
                                        }
                                    </React.Fragment>
                                ))}
                            </div>

                            <div className="flex justify-center mt-4 md:col-span-3">
                                <button type="button" onClick={addEmail} aria-label="Add another email" className="text-blue-600 bg-blue-50 hover:bg-blue-100 h-9 w-9 rounded-full flex items-center justify-center transition-colors">
                                    <FaPlus />
                                </button>
                            </div>

                            <div className="flex justify-center pt-8">
                                <button disabled={formLoading} type="submit" className="w-full md:w-auto px-16 py-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 transition-all duration-300 ease-in-out">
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

export default InsuranceLTDForm;
