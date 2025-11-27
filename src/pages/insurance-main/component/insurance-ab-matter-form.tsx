import Loader from 'components/common/Loader/loader';
import Input from 'components/form/Input';
import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { toast } from 'react-toastify';
import { HttpService } from 'services/httpservice';
import { RoomService } from 'services/roomservice';

// --- INTERFACES & CONFIGURATION ---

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

// --- HELPER FUNCTIONS & SHARED COMPONENTS ---

const formatDateForInput = (dateStr: string | undefined | null): string => {
    if (!dateStr) return '';
    if (dateStr.includes('/')) {
        const parts = dateStr.split('/');
        if (parts.length === 3) {
            const [month, day, year] = parts;
            return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        }
    }
    if (dateStr.match(/^\d{4}-\d{2}-\d{2}/)) {
        return dateStr.split('T')[0];
    }
    return '';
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


interface InputLabelProps {
    children: React.ReactNode;
}

const InputLabel: React.FC<InputLabelProps> = ({ children }) => (
    <label className="block text-sm font-medium text-gray-700 mb-1">
        {children}
    </label>
);

// --- MAIN INSURANCE AB MATTER COMPONENT ---

interface InsuranceABMatterProps {
    onClose: () => void;
    singleCaseData?: Record<string, any>;
    getCaseData: () => void;
    emptyData: any;
    requestUuid: string;
    step: string;
}

const InsuranceABMatter: React.FC<InsuranceABMatterProps> = ({ onClose, singleCaseData, getCaseData, requestUuid, step }) => {
    const isEditMode = !!(singleCaseData && Object.keys(singleCaseData).length > 0);

    const [formData, setFormData] = useState<Record<string, any>>({ additionalEmails: [''], caseType: requestUuid });
    const [initialFormData, setInitialFormData] = useState<Record<string, any> | null>(null);
    const [caseUuid, setCaseUuid] = useState<string | null>(null);
    const [fields, setFields] = useState<Field[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [formLoading, setFormLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    // --- Fetch Fields ---
    useEffect(() => {
        const fetchFields = async () => {
            setLoading(true);
            try {
                const response = await RoomService.GetInsuranceFormABPrompts();
                const raw = response?.data?.body;

                const parseFields = (items: any[]): Field[] => items.map(item => ({
                    key: String(item.key),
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

                setFields(Array.isArray(raw) && raw.length > 0 ? parseFields(raw) : []);
            } catch (error) {
                console.error('Error fetching AB form prompts:', error);
                setFields([]);
            }
            setLoading(false);
        };
        fetchFields();
    }, []);

    // --- Populate Data in Edit Mode ---
    useEffect(() => {
        if (isEditMode && singleCaseData && fields.length > 0) {
            setCaseUuid(singleCaseData.caseUuid);
            const populatedData: Record<string, any> = {};

            const populateFields = (fieldList: Field[]) => {
                fieldList.forEach(field => {
                    const value = singleCaseData[field.key];

                    if (value !== undefined && value !== null) {
                        if (field.type === 'date') {
                            populatedData[field.key] = formatDateForInput(value);
                        } else if (field.multiple && field.key === 'additionalEmails') {
                            try {
                                const parsedEmails = JSON.parse(value);
                                populatedData[field.key] = Array.isArray(parsedEmails) && parsedEmails.length > 0 ? parsedEmails : [''];
                            } catch {
                                populatedData[field.key] = [''];
                            }
                        } else if (field.key === 'primaryAttorneyEmail') {
                            try {
                                const parsedEmail = JSON.parse(value);
                                populatedData[field.key] = Array.isArray(parsedEmail) ? parsedEmail[0] || '' : '';
                            } catch {
                                populatedData[field.key] = '';
                            }
                        } else {
                            populatedData[field.key] = value;
                        }
                    } else {
                        populatedData[field.key] = '';
                    }

                    // 🔑 Handle conditional fields recursively
                    if (field.conditional) {
                        populateFields(field.conditional.fields);
                    }
                });
            };

            populateFields(fields);

            if (populatedData.additionalEmails && populatedData.additionalEmails.length === 0) {
                populatedData.additionalEmails = [''];
            }

            setFormData(populatedData);
            setInitialFormData(populatedData);
        }
    }, [singleCaseData, isEditMode, fields]);

    // --- Handlers ---
    const handleChange = (key: string, value: any) => {
        const updatedFormData = { ...formData, [key]: value };
        const fieldDef = fields.find(f => f.key === key);

        if (fieldDef?.conditional) {
            const conditionValue = fieldDef.conditional.when === 'Yes' ? 1 : (fieldDef.conditional.when === 'No' ? 0 : -1);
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

    const addEmail = () => setFormData(prev => ({ ...prev, additionalEmails: [...(prev.additionalEmails || []), ''] }));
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
        if (errors["additionalEmails"]) {
            setErrors(prev => ({ ...prev, additionalEmails: '' }));
        }
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const newErrors: Record<string, string> = {};

        const validateFields = (fieldsToValidate: Field[]) => {
            fieldsToValidate.forEach((field) => {
                const fieldValue = formData[field.key];
                if (field.key === 'additionalEmails') {
                    const emails: string[] = Array.isArray(fieldValue) ? fieldValue : [];
                    const hasInvalid = emails.some((email) => {
                        const trimmed = (email || '').trim();
                        return trimmed && !/\S+@\S+\.\S+/.test(trimmed);
                    });
                    if (hasInvalid) {
                        newErrors[field.key] = `Please enter valid email address(es).`;
                    }
                } else {
                    if (field.required && (!fieldValue || fieldValue === '')) {
                        newErrors[field.key] = `${field.label} is required.`;
                    }

                    if (field.type === 'email' && fieldValue && !/\S+@\S+\.\S+/.test(fieldValue)) {
                        newErrors[field.key] = `Please enter a valid email address.`;
                    }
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
            document.getElementsByName(firstKey)?.[0]?.focus();
            return;
        }

        setFormLoading(true);
        try {
            const payload = {
                ...formData,
                primaryAttorneyEmail: [formData.primaryAttorneyEmail].filter(Boolean),
                additionalEmails: (formData.additionalEmails || [])
                    .map((e: string) => (e || '').trim())
                    .filter(Boolean),
                ...(isEditMode ? { caseTypeUuid: singleCaseData?.caseTypeUuid } : {}),
            };

            const url = isEditMode ? `inc-case/update/${caseUuid}` : 'inc-case/create';
            await HttpService.CoreApiPost(url, payload);
            toast.success(`Case ${isEditMode ? 'updated' : 'created'} successfully`);
            getCaseData();
            onClose();
        } catch (error: any) {
            toast.error(error?.response?.data?.message || `An error occurred.`);
        } finally {
            setFormLoading(false);
        }
    };

    const renderField = (field: Field) => {
        const { key, label, type, required, options, multiple } = field;
        const errorMessage = errors[key];
        const colSpan = ['plaintiffFirstName', 'plaintiffLastName', 'plaintiffDOB'].includes(key) ? 'md:col-span-1' : 'md:col-span-3';

        if (type === 'radio') {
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
                                            readOnly // ✅ important for controlled component
                                        />
                                        <span className="ml-2 text-gray-700">{opt}</span>
                                    </label>
                                );
                            })}
                        </div>
                    </div>
                    {errorMessage && (
                        <p className="text-red-500 text-xs mt-1">{errorMessage}</p>
                    )}
                </div>

            );
        }

        if (multiple && key === 'additionalEmails') {
            return (
                <div key={key} className={colSpan}>
                    <InputLabel>{label} (optional)</InputLabel>
                    {(formData.additionalEmails || ['']).map((email: string, idx: number) => (
                        <div key={idx} className="relative mb-3">
                            <Input name={`${key}-${idx}`} type="email" placeholder={`${label} ${idx + 1}`} value={email}
                                onChange={(e) => updateEmail(idx, e.target.value)}
                                className="w-full px-3 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-offset-1 border-gray-300 focus:ring-blue-500"
                            />
                            {formData.additionalEmails.length > 1 && (
                                <button type="button" onClick={() => removeEmail(idx)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-600">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z" clipRule="evenodd" /></svg>
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            );
        }

        return (
            <div key={key} className={colSpan}>
                <Input name={key} label={`${label} ${required ? '*' : ''}`} type={type} placeholder={label} value={formData[key] || ''}
                    onChange={(e) => handleChange(key, e.target.value)}
                    className={`w-full px-3 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-offset-1 ${errorMessage ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                    errorMsg={errorMessage} 
                />
            </div>
        );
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
                        {step === 'healthCare' ?
                            <h2 className="text-3xl font-bold text-gray-900 mb-8">{isEditMode ? 'Edit Health Care Case' : 'Open New Health Care Case'}</h2>
                            :

                            <h2 className="text-3xl font-bold text-gray-900 mb-8">{isEditMode ? 'Edit AB Matter Case' : 'Open New AB Matter Case'}</h2>}
                        <form onSubmit={handleSubmit} noValidate>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-8">
                                {fields.map((field) => (
                                    <React.Fragment key={field.key}>
                                        {renderField(field)}
                                        {field.conditional && formData[field.key] === (field.conditional.when === 'No' ? 0 : 1) &&
                                            field.conditional.fields.map(renderField)
                                        }
                                    </React.Fragment>
                                ))}
                            </div>

                            <div className="flex justify-center mt-4 md:col-span-3">
                                <button type="button" onClick={addEmail} aria-label="Add another email" className="text-blue-600 bg-blue-50 hover:bg-blue-100 h-9 w-9 rounded-full flex items-center justify-center transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                                </button>
                            </div>

                            <div className="flex justify-center pt-8">
                                <button disabled={formLoading} type="submit" className="w-full md:w-auto px-16 py-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 disabled:bg-gray-400">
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

export default InsuranceABMatter;
