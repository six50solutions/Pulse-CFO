import React from 'react';

export const Six50Logo = ({ className = "h-6 w-auto" }: { className?: string }) => (
    <svg
        viewBox="0 0 300 140"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="six50"
    >
        <defs>
            <linearGradient id="goldShift" x1="0%" y1="0%" x2="200%" y2="0%">
                <stop offset="0%" stopColor="currentColor">
                    <animate attributeName="offset" values="-1; 0" dur="3s" repeatCount="indefinite" />
                </stop>
                <stop offset="40%" stopColor="currentColor">
                    <animate attributeName="offset" values="-0.6; 0.4" dur="3s" repeatCount="indefinite" />
                </stop>
                <stop offset="50%" stopColor="#D4AF37">
                    <animate attributeName="offset" values="-0.5; 0.5" dur="3s" repeatCount="indefinite" />
                </stop>
                <stop offset="60%" stopColor="currentColor">
                    <animate attributeName="offset" values="-0.4; 0.6" dur="3s" repeatCount="indefinite" />
                </stop>
                <stop offset="100%" stopColor="currentColor">
                    <animate attributeName="offset" values="0; 1" dur="3s" repeatCount="indefinite" />
                </stop>
            </linearGradient>
        </defs>
        <text
            x="0"
            y="100"
            fontFamily="'Space Grotesk', Inter, sans-serif"
            fontSize="100"
            fontWeight="600"
            letterSpacing="-1"
            fill="url(#goldShift)"
        >
            six50
        </text>
    </svg>
);
