import React, { useState, useEffect } from 'react';
import { Exercise } from '../../types/Exercise';
import { getExercises, addExercise, updateExercise, deleteExercise } from '../../services/exerciseService';
import ExerciseForm from './ExerciseForm';
import ExerciseList from './ExerciseList';
import Pagination from './Pagination';
import SearchFilter from './SearchFilter';
import styles from './ExerciseManager.module.css';

const ExerciseManager: React.FC = () => {
 const [exercises, setExercises] = useState<Exercise[]>([]);
  const [filteredExercises, setFilteredExercises] = useState<Exercise[]>([]);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [isAddingExercise, setIsAddingExercise] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterOptions, setFilterOptions] = useState({
    difficulty: '',
    equipment: '',
    category: '',
    type: '',
    muscleGroup: '',
  });

  useEffect(() => {
    loadExercises();
  }, []);

  useEffect(() => {
    filterExercises();
  }, [exercises, searchTerm, filterOptions]);

  const loadExercises = async () => {
    const loadedExercises = await getExercises();
    setExercises(loadedExercises);
  };

  const filterExercises = () => {
    let filtered = exercises.filter((exercise) =>
      exercise.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exercise.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filterOptions.difficulty) {
      filtered = filtered.filter(exercise => exercise.difficulty === filterOptions.difficulty);
    }
    if (filterOptions.equipment) {
      filtered = filtered.filter(exercise => exercise.equipment.includes(filterOptions.equipment));
    }
    if (filterOptions.category) {
      filtered = filtered.filter(exercise => exercise.category === filterOptions.category);
    }
    if (filterOptions.type) {
      filtered = filtered.filter(exercise => exercise.type === filterOptions.type);
    }
    if (filterOptions.muscleGroup) {
      filtered = filtered.filter(exercise => exercise.muscleGroups.includes(filterOptions.muscleGroup));
    }

    setFilteredExercises(filtered);
    setCurrentPage(1);
  };

  const handleAddExercise = async (exercise: Omit<Exercise, 'id'>) => {
    const newExercise = await addExercise(exercise);
    setExercises([...exercises, newExercise]);
    setIsAddingExercise(false);
  };

  const handleUpdateExercise = async (exercise: Exercise) => {
    const updatedExercise = await updateExercise(exercise);
    setExercises(exercises.map(e => e.id === updatedExercise.id ? updatedExercise : e));
    setSelectedExercise(null);
  };

  const handleDeleteExercise = async (id: string) => {
    await deleteExercise(id);
    setExercises(exercises.filter(e => e.id !== id));
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredExercises.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Exercise Manager</h2>
        <button className={styles.addButton} onClick={() => setIsAddingExercise(true)}>Add New Exercise</button>
      </div>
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
          onSubmit={handleUpdateExercise} 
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
