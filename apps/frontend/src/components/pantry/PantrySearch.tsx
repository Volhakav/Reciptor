import React, { useEffect, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { api } from '../../api/client';
import type { Product } from './types';

interface PantrySearchProps {
  onSelectProduct: (product: Product) => void;
  onCreateProduct: (name: string) => void;
}

export const PantrySearch: React.FC<PantrySearchProps> = ({ onSelectProduct, onCreateProduct }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // debounced product search
  useEffect(() => {
    if (query.trim().length < 2) return;
    const handle = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.get('/products', { params: { q: query.trim(), limit: 10 } });
        setSuggestions(res.data || []);
        setShowSuggestions(true);
      } catch (err) {
        console.error(err);
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(handle);
  }, [query]);

  const handleSelect = (product: Product) => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
    onSelectProduct(product);
  };

  const handleCreateCustom = () => {
    const name = query.trim();
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
    onCreateProduct(name);
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              const value = e.target.value;
              setQuery(value);
              if (value.trim().length < 2) {
                setSuggestions([]);
                setSearching(false);
              }
            }}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            placeholder="Search products (e.g. tomato, chicken)…"
            className="h-11 w-full rounded-xl border border-line-strong bg-white pl-10 pr-3.5 text-sm text-ink placeholder:text-muted/55 transition-all focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
          />
        </div>
        {searching && <Loader2 className="h-4 w-4 animate-spin text-muted" />}
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <ul className="absolute z-10 mt-1.5 max-h-60 w-full overflow-y-auto rounded-2xl border border-line bg-surface shadow-lift">
          {suggestions.map((product) => (
            <li key={product.id}>
              <button
                type="button"
                onClick={() => handleSelect(product)}
                className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-[13px] transition-colors hover:bg-canvas"
              >
                <span className="font-medium text-ink">{product.name}</span>
                {product.category && (
                  <span className="text-[10.5px] font-semibold uppercase tracking-wide text-muted">
                    {product.category}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {showSuggestions && suggestions.length === 0 && query.trim().length >= 2 && !searching && (
        <div className="absolute z-10 mt-1.5 w-full rounded-2xl border border-line bg-surface p-3 shadow-lift">
          <p className="text-[12px] text-muted">
            No products found.{' '}
            <button
              type="button"
              onClick={handleCreateCustom}
              className="font-semibold text-brand-600 hover:text-brand-700"
            >
              Add "{query.trim()}" as a new product
            </button>
          </p>
        </div>
      )}
    </div>
  );
};
