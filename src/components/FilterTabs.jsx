import React from 'react';

const FilterTabs = ({ activeFilter, onFilterChange, filters }) => {
  return (
    <div className="flex flex-nowrap sm:flex-wrap sm:justify-center gap-2 mb-8 sm:mb-12 overflow-x-auto sm:overflow-visible -mx-4 px-4 sm:mx-0 sm:px-0 pb-2 sm:pb-0 snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Filter mentors by subject">
      {filters.map((filter) => (
        <button
          key={filter.value}
          onClick={() => onFilterChange(filter.value)}
          role="tab"
          aria-selected={activeFilter === filter.value}
          aria-controls="mentors-grid"
          className={`
            shrink-0 snap-start min-h-[44px] px-5 sm:px-6 py-3 rounded-full font-semibold text-sm transition-all duration-300 transform hover:scale-105 active:scale-95
            focus:outline-none focus:ring-2 focus:ring-african_violet focus:ring-offset-2
            ${activeFilter === filter.value
              ? 'bg-eminence text-white shadow-lg shadow-eminence/30'
              : 'bg-white text-grape hover:bg-african_violet/10 border border-african_violet/20 hover:border-african_violet/40'
            }
          `}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
};

export default FilterTabs;
