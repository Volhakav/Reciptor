import React from 'react';
import { Check } from 'lucide-react';

export const PreferencesSavedNotice: React.FC = () => (
  <div className="flex items-start gap-2.5 rounded-xl border border-leaf-200 bg-leaf-50 p-3 text-[12.5px] font-medium text-leaf-700">
    <Check className="mt-0.5 h-4 w-4 shrink-0" />
    <span>
      Preferences saved to your account. They will be applied automatically when generating recipes.
    </span>
  </div>
);
