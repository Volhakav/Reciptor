import React from 'react';

/** Shopping cart glyph used by the shopping list header, rows and empty state. */
export const ShoppingCartIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="8" cy="21" r="1" />
    <circle cx="19" cy="21" r="1" />
    <path d="M2.05 2.05h2l1.66 17.46c.12 1.16.99 2.02 2.16 1.12h15.82c1.16-.92 1.64-2.36 1.17-3.42l-3.7-8.48c-.47-1.07-1.6-1.73-2.73-1.73H5.2l-.7-3.78c-.14-.78-.77-1.33-1.6-1.33H2.05z" />
  </svg>
);
