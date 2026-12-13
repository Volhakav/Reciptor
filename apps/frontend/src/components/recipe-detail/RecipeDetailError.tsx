import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { Button } from '../ui/Button';

interface RecipeDetailErrorProps {
  message: string;
}

export const RecipeDetailError: React.FC<RecipeDetailErrorProps> = ({ message }) => (
  <div className="mt-5 rounded-3xl border border-line bg-surface p-10 text-center shadow-soft">
    <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-berry-50 text-berry-500">
      <AlertCircle className="h-6 w-6" />
    </span>
    <h2 className="mt-4 font-display text-xl text-ink">{message}</h2>
    <p className="mx-auto mt-1.5 max-w-sm text-[13px] text-muted">
      The recipe may have been removed from your cookbook.
    </p>
    <Link to="/favorites" className="mt-5 inline-block">
      <Button>
        <ArrowLeft className="h-4 w-4" />
        Return to saved recipes
      </Button>
    </Link>
  </div>
);
