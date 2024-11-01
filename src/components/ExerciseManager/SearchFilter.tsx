import React from 'react';
import { Discipline, ExerciseType, MuscleGroup, Equipment, Difficulty } from '../../types';
import styles from './SearchFilter.module.css';

export interface FilterOptions {
  difficulty?: Difficulty;
  discipline?: Discipline;
  primaryType?: ExerciseType;
  primaryMuscleGroup?: MuscleGroup;
  equipment: Equipment[];
  targetArea?: string;
  tag?: string;
  benefit?: string;
}

interface SearchFilterProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filterOptions: FilterOptions;
  setFilterOptions: (options: FilterOptions) => void;
  className?: string;
}

const SearchFilter: React.FC<SearchFilterProps> = ({
  searchTerm,
  setSearchTerm,
  filterOptions,
  setFilterOptions,
  className,
}) => {
  // Format filter names for display
  const formatFilterName = (name: string): string => {
    const nameMap: Record<string, string> = {
      primaryMuscleGroup: 'Muscle Group',
      primaryType: 'Type',
      difficulty: 'Difficulty',
      discipline: 'Discipline',
      equipment: 'Equipment',
      targetArea: 'Target Area'
    };
    return nameMap[name] || name;
  };

  // Format filter values for display
  const formatFilterValue = (value: any): string => {
    if (Array.isArray(value)) {
      return value.map(v => formatFilterValue(v)).join(', ');
    }
    
    if (typeof value === 'string') {
      // Convert camelCase or snake_case to Title Case with spaces
      return value
        .replace(/([A-Z])/g, ' $1') // Add space before capital letters
        .replace(/_/g, ' ') // Replace underscores with spaces
        .replace(/^\w/, c => c.toUpperCase()) // Capitalize first letter
        .trim();
    }
    
    return String(value);
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    console.log('Filter change:', { name, value, currentFilters: filterOptions });
    
    // Convert empty strings to undefined
    const newValue = value === '' ? undefined : value;
    
    if (name === 'equipment') {
      setFilterOptions({ 
        ...filterOptions, 
        [name]: newValue ? [newValue as Equipment] : [] 
      });
    } else {
      // Type assertion based on filter name
      let typedValue;
      switch (name) {
        case 'difficulty':
          typedValue = newValue as Difficulty | undefined;
          break;
        case 'discipline':
          typedValue = newValue as Discipline | undefined;
          break;
        case 'primaryType':
          typedValue = newValue as ExerciseType | undefined;
          break;
        case 'primaryMuscleGroup':
          typedValue = newValue as MuscleGroup | undefined;
          break;
        default:
          typedValue = newValue;
      }
      
      setFilterOptions({ ...filterOptions, [name]: typedValue });
    }
  };

  const clearFilters = () => {
    console.log('Clearing filters');
    setSearchTerm('');
    setFilterOptions({
      difficulty: undefined,
      discipline: undefined,
      primaryType: undefined,
      primaryMuscleGroup: undefined,
      equipment: [],
      targetArea: undefined,
      tag: undefined,
      benefit: undefined,
    });
  };

  const isFilterActive = (filterName: keyof FilterOptions) => {
    if (filterName === 'equipment') {
      return filterOptions[filterName].length > 0;
    }
    return filterOptions[filterName] !== undefined && filterOptions[filterName] !== '';
  };

  const renderSelect = (name: keyof FilterOptions, options: string[]) => (
    <div className={`${styles.filterWrapper} ${isFilterActive(name) ? styles.activeFilter : ''}`}>
      <select
        name={name}
        value={name === 'equipment' ? filterOptions[name][0] || '' : filterOptions[name] || ''}
        onChange={handleFilterChange}
        className={styles.filterSelect}
      >
        <option value="">All {formatFilterName(name)}</option>
        {options.map(option => (
          <option key={option} value={option}>
            {formatFilterValue(option)}
          </option>
        ))}
      </select>
      {isFilterActive(name) && <span className={styles.activeFilterIndicator}></span>}
    </div>
  );

  // Create formatted active filters display
  const activeFilters = Object.entries(filterOptions)
    .filter(([_, value]) => value !== undefined && (Array.isArray(value) ? value.length > 0 : true))
    .map(([key, value]) => ({
      name: formatFilterName(key),
      value: formatFilterValue(value)
    }));

  return (
    <div className={`${styles.searchFilter} ${className}`}>
      <input
        type="text"
        placeholder="Search exercises..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className={styles.searchInput}
      />
      {renderSelect('difficulty', Object.values(Difficulty))}
      {renderSelect('discipline', Object.values(Discipline))}
      {renderSelect('primaryType', Object.values(ExerciseType))}
      {renderSelect('primaryMuscleGroup', Object.values(MuscleGroup))}
      {renderSelect('equipment', Object.values(Equipment))}
      {renderSelect('targetArea', [
        'upperBody',
        'lowerBody',
        'fullBody',
        'core',
      ])}
      
      {activeFilters.length > 0 && (
        <div className={`${styles.activeFilters} text-xs text-gray-500 mt-2`}>
          Active filters: {activeFilters.map(({ name, value }, index) => (
            <span key={name}>
              {index > 0 && ' | '}
              {name}: {value}
            </span>
          ))}
        </div>
      )}
      
      {(activeFilters.length > 0 || searchTerm) && (
        <button onClick={clearFilters} className={styles.clearFiltersButton}>
          Clear Filters
        </button>
      )}
    </div>
  );
};

export default SearchFilter;
