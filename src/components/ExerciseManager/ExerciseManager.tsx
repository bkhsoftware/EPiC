import React, { useState, useEffect } from 'react';
import { Exercise, NewExercise, FitnessLevel, ExerciseType, ExerciseCategory } from '../../types';
import { getExercises, addExercise, updateExercise, deleteExercise, getFilteredExercises } from '../../services/exerciseService';
import ExerciseForm from './ExerciseForm';
import ExerciseList from './ExerciseList';
import Pagination from './Pagination';
import SearchFilter, { FilterOptions } from './SearchFilter';
import styles from './ExerciseManager.module.css';

const ExerciseManager: React.FC = () => {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [filteredExercises, setFilteredExercises] = useState<Exercise[]>([]);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [isAddingExercise, setIsAddingExercise] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    difficulty: undefined,
    equipment: [],
    category: undefined,
    type: undefined,
    muscleGroup: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadExercises();
  }, []);

  useEffect(() => {
    filterExercises();
  }, [exercises, searchTerm, filterOptions]);

  const loadExercises = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const loadedExercises = await getExercises();
      setExercises(loadedExercises);
    } catch (err) {
      setError('Failed to load exercises. Please try again later.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const filterExercises = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const filtered = await getFilteredExercises({
        name: searchTerm,
        description: searchTerm,
        ...filterOptions,
        equipment: filterOptions.equipment,
        muscleGroups: filterOptions.muscleGroup ? [filterOptions.muscleGroup] : undefined,
      });
      setFilteredExercises(filtered);
      setCurrentPage(1);
    } catch (err) {
      setError('Failed to filter exercises. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddExercise = async (exercise: NewExercise) => {
    setError(null);
    try {
      const newExercise = await addExercise(exercise);
      setExercises([...exercises, newExercise]);
      setIsAddingExercise(false);
    } catch (err) {
      setError('Failed to add exercise. Please try again.');
      console.error(err);
    }
  };

  const handleUpdateExercise = async (id: string, exercise: NewExercise) => {
    setError(null);
    try {
      const updatedExercise = await updateExercise(id, exercise);
      setExercises(exercises.map(e => e.id === updatedExercise.id ? updatedExercise : e));
      setSelectedExercise(null);
    } catch (err) {
      setError('Failed to update exercise. Please try again.');
      console.error(err);
    }
  };

  const handleDeleteExercise = async (id: string) => {
    setError(null);
    try {
      await deleteExercise(id);
      setExercises(exercises.filter(e => e.id !== id));
    } catch (err) {
      setError('Failed to delete exercise. Please try again.');
      console.error(err);
    }
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredExercises.slice(indexOfFirstItem, indexOfLastItem);

  if (isLoading) {
    return <div>Loading exercises...</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Exercise Manager</h2>
        <button className={styles.addButton} onClick={() => setIsAddingExercise(true)}>Add New Exercise</button>
      </div>
      {error && <div className={styles.error}>{error}</div>}
      <SearchFilter 
        searchTerm={searchTerm} 
        setSearchTerm={setSearchTerm}
        filterOptions={filterOptions}
        setFilterOptions={setFilterOptions}
        className={styles.searchFilter}
      />
      {isAddingExercise && (
        <ExerciseForm onSubmit={handleAddExercise} onCancel={() => setIsAddingExercise(false)} />
      )}
      {selectedExercise && (
        <ExerciseForm 
          exercise={selectedExercise} 
          onSubmit={(updatedExercise) => handleUpdateExercise(selectedExercise.id, updatedExercise)}
          onCancel={() => setSelectedExercise(null)} 
        />
      )}
      <ExerciseList 
        exercises={currentItems}
        onEdit={setSelectedExercise}
        onDelete={handleDeleteExercise}
        className={styles.list}
        itemClassName={styles.listItem}
        editButtonClassName={styles.editButton}
        deleteButtonClassName={styles.deleteButton}
      />
      <Pagination 
        itemsPerPage={itemsPerPage}
        totalItems={filteredExercises.length}
        paginate={setCurrentPage}
        currentPage={currentPage}
        className={styles.pagination}
      />
    </div>
  );
};

export default ExerciseManager;
