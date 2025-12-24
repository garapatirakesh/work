import React from 'react';

export const BrandIcons: Record<string, React.FC<{ size: number; color?: string }>> = {
    aws: ({ size }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" stroke="#FF9900" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 22V12" stroke="#FF9900" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M22 7L12 12L2 7" stroke="#FF9900" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    ),
    azure: ({ size }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5.5 19L18.5 19L12 4L5.5 19Z" stroke="#0089D6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 4L15.5 11.5L8.5 11.5L12 4Z" fill="#0089D6" />
        </svg>
    ),
    gcp: ({ size }) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="#4285F4" strokeWidth="2" />
            <path d="M12 18C15.3137 18 18 15.3137 18 12C18 8.68629 15.3137 6 12 6C8.68629 6 6 8.68629 6 12C6 15.3137 8.68629 18 12 18Z" fill="#34A853" />
            <path d="M12 12L22 12" stroke="#FBBC05" strokeWidth="2" />
        </svg>
    )
};
