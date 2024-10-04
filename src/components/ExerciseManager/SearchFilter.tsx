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
  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'equipment') {
      setFilterOptions({ ...filterOptions, [name]: value ? [value as Equipment] : [] });
    } else {
      setFilterOptions({ ...filterOptions, [name]: value || undefined });
    }
  };

  const clearFilters = () => {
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
        <option value="">All {name.charAt(0).toUpperCase() + name.slice(1).replace(/([A-Z])/g, ' $1')}s</option>
        {options.map(option => (
          <option key={option} value={option}>
            {option.charAt(0).toUpperCase() + option.slice(1).replace(/([A-Z])/g, ' $1')}
          </option>
        ))}
      </select>
      {isFilterActive(name) && <span className={styles.activeFilterIndicator}></span>}
    </div>
  );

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
      {renderSelect('tag', [
        'weightLoss',
        'muscleBuilding',
        'endurance',
        'mobility',
        'strength',
        'flexibility',
        'balance',
        'powerlifting',
        'bodyweight',
        'functionalFitness',
        'rehabilitation',
      ])}
      {renderSelect('benefit', [
        'cardiovascularHealth',
        'strengthGain',
        'flexibilityImprovement',
        'balanceEnhancement',
        'muscleHypertrophy',
        'fatLoss',
        'stressReduction',
        'posturalImprovement',
        'boneHealthEnhancement',
        'metabolicBoost',
      ])}
      <button onClick={clearFilters} className={styles.clearFiltersButton}>Clear Filters</button>
    </div>
  );
};

export default SearchFilter;
