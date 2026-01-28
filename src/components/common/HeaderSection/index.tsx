import React from 'react';
import colors from 'styles/color';

interface HeaderSectionProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    iconBgColor?: string;
    titleColor?: string;
    descriptionColor?: string;
    maxWidth?: string;
    className?: string;
}

const HeaderSection: React.FC<HeaderSectionProps> = ({
    icon,
    title,
    description,
    iconBgColor = colors.button,
    titleColor = colors.secondary,
    descriptionColor = 'text-gray-500',
    maxWidth = 'max-w-2xl',
    className = ''
}) => {
    return (
        <div className={`flex flex-col items-center text-center ${className}`}>
            {/* Header Icon */}
            <div
                className={`p-3 rounded-[12px] mb-4 shadow-sm flex items-center justify-center`}
                style={{ backgroundColor: iconBgColor }}
            >
                {icon}
            </div>

            {/* Title */}
            <h1
                className="text-[22px] font-semibold mb-2"
                style={{ color: titleColor }}
            >
                {title}
            </h1>

            {/* Description */}
            <p className={`${descriptionColor} ${maxWidth} text-[14px] leading-relaxed`}>
                {description}
            </p>
        </div>
    );
};

export default HeaderSection;
