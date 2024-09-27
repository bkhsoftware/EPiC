import React from 'react';
import styles from './SearchFilter.module.css';

interface FilterOptions {
  difficulty: string;
  equipment: string;
  category: string;
  type: string;
  muscleGroup: string;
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
    setFilterOptions({ ...filterOptions, [name]: value });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilterOptions({
      difficulty: '',
      equipment: '',
      category: '',
      type: '',
      muscleGroup: '',
    });
  };

  const isFilterActive = (filterName: keyof FilterOptions) => filterOptions[filterName] !== '';

  const renderSelect = (name: keyof FilterOptions, options: { value: string; label: string }[]) => (
    <div className={`${styles.filterWrapper} ${isFilterActive(name) ? styles.activeFilter : ''}`}>
      <select
        name={name}
        value={filterOptions[name]}
        onChange={handleFilterChange}
        className={styles.filterSelect}
      >
        <option value="">All {name.charAt(0).toUpperCase() + name.slice(1)}s</option>
        {options.map(option => (
          <option key={option.value} value={option.value}>{option.label}</option>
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
      {renderSelect('difficulty', [
        { value: 'beginner', label: 'Beginner' },
        { value: 'intermediate', label: 'Intermediate' },
        { value: 'advanced', label: 'Advanced' },
      ])}
      {renderSelect('equipment', [
        { value: 'none', label: 'No Equipment' },
        { value: 'dumbbell', label: 'Dumbbell' },
        { value: 'barbell', label: 'Barbell' },
        { value: 'resistance band', label: 'Resistance Band' },
        { value: 'yoga mat', label: 'Yoga Mat' },
      ])}
      {renderSelect('category', [
        { value: 'calisthenics', label: 'Calisthenics' },
        { value: 'gym', label: 'Gym' },
        { value: 'yoga', label: 'Yoga' },
        { value: 'pilates', label: 'Pilates' },
        { value: 'other', label: 'Other' },
      ])}
      {renderSelect('type', [
        { value: 'strength', label: 'Strength' },
        { value: 'cardio', label: 'Cardio' },
        { value: 'flexibility', label: 'Flexibility' },
        { value: 'balance', label: 'Balance' },
      ])}
      {renderSelect('muscleGroup', [
        { value: 'chest', label: 'Chest' },
        { value: 'back', label: 'Back' },
        { value: 'shoulders', label: 'Shoulders' },
        { value: 'biceps', label: 'Biceps' },
        { value: 'triceps', label: 'Triceps' },
        { value: 'legs', label: 'Legs' },
        { value: 'core', label: 'Core' },
      ])}
      <button onClick={clearFilters} className={styles.clearFiltersButton}>Clear Filters</button>
    </div>
  );
};

export default SearchFilter;
