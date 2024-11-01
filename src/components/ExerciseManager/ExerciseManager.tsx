import React, { useState, useEffect } from 'react';
import { Exercise, NewExercise } from '../../types';
import { getExercises, addExercise, updateExercise, deleteExercise } from '../../services/exerciseService';
import ExerciseForm from './ExerciseForm';
import ExerciseList from './ExerciseList';
import ExerciseView from './ExerciseView';
import Pagination from './Pagination';
import SearchFilter, { FilterOptions } from './SearchFilter';
import Modal from '../common/Modal';
import ConfirmationDialog from './ConfirmationDialog';
import styles from './ExerciseManager.module.css';

interface ExerciseManagerProps {
  showPreviews: boolean;
}

export const filterExercises = (exercises: Exercise[], filters: FilterOptions, searchTerm: string = ''): Exercise[] => {
  console.log('Filtering exercises:', { 
    totalExercises: exercises.length,
    filters,
    searchTerm,
    sampleExercise: exercises[0] // Log first exercise for reference
  });

  const filtered = exercises.filter(exercise => {
    // Log matching process for first few exercises
    const shouldLog = exercises.indexOf(exercise) < 3;
    if (shouldLog) {
      console.log('Checking exercise:', {
        name: exercise.name,
        difficulty: exercise.difficulty,
        discipline: exercise.discipline,
        primaryType: exercise.primaryType,
        primaryMuscleGroup: exercise.primaryMuscleGroup,
        equipment: exercise.requiredEquipment
      });
    }

    // Search term filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = 
        exercise.name.toLowerCase().includes(searchLower) ||
        exercise.description.toLowerCase().includes(searchLower);
      
      if (!matchesSearch) {
        if (shouldLog) console.log('Failed search term match');
        return false;
      }
    }

    // Check each filter
    if (filters.difficulty && exercise.difficulty.toLowerCase() !== filters.difficulty.toLowerCase()) {
      if (shouldLog) console.log('Failed difficulty match');
      return false;
    }

    if (filters.discipline && exercise.discipline.toLowerCase() !== filters.discipline.toLowerCase()) {
      if (shouldLog) console.log('Failed discipline match');
      return false;
    }

    if (filters.primaryType && exercise.primaryType.toLowerCase() !== filters.primaryType.toLowerCase()) {
      if (shouldLog) console.log('Failed primaryType match');
      return false;
    }

    if (filters.primaryMuscleGroup && 
        exercise.primaryMuscleGroup.toLowerCase() !== filters.primaryMuscleGroup.toLowerCase()) {
      if (shouldLog) console.log('Failed primaryMuscleGroup match');
      return false;
    }

    if (filters.equipment && filters.equipment.length > 0) {
      const hasAllEquipment = filters.equipment.every(eq =>
        exercise.requiredEquipment.some(exerciseEq => 
          exerciseEq.toLowerCase() === eq.toLowerCase()
        )
      );
      if (!hasAllEquipment) {
        if (shouldLog) console.log('Failed equipment match');
        return false;
      }
    }

    if (shouldLog) console.log('Exercise passed all filters');
    return true;
  });

  console.log('Filter results:', {
    matchingExercises: filtered.length,
    firstMatch: filtered[0]
  });

  return filtered;
};

const ExerciseManager: React.FC<ExerciseManagerProps> = ({ showPreviews }) => {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [filteredExercises, setFilteredExercises] = useState<Exercise[]>([]);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [isAddingExercise, setIsAddingExercise] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    difficulty: undefined,
    discipline: undefined,
    primaryType: undefined,
    primaryMuscleGroup: undefined,
    equipment: [],
    targetArea: undefined,
    tag: undefined,
    benefit: undefined,
  });
  const [viewingExercise, setViewingExercise] = useState<Exercise | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [exerciseToDelete, setExerciseToDelete] = useState<Exercise | null>(null);

  useEffect(() => {
    const loadExercises = async () => {
      try {
        const loadedExercises = await getExercises();
        console.log('Loaded exercises:', loadedExercises.length); // Debug log
        setExercises(loadedExercises);
      } catch (error) {
        console.error('Failed to load exercises:', error);
      }
    };
    
    loadExercises();
  }, []);

  useEffect(() => {
    const filtered = filterExercises(exercises, filterOptions, searchTerm);
    setFilteredExercises(filtered);
  }, [exercises, searchTerm, filterOptions]);

  const handleAddExercise = async (exercise: NewExercise) => {
    try {
      const newExercise = await addExercise(exercise as Exercise);
      setExercises(prev => [...prev, newExercise]);
    } catch (error) {
      console.error('Failed to add exercise:', error);
    }
  };

  const handleEditExercise = (exercise: Exercise) => {
    setSelectedExercise(exercise);
    setIsEditModalOpen(true);
  };

  const handleViewExercise = (exercise: Exercise) => {
    setViewingExercise(exercise);
    setIsViewModalOpen(true);
  };

  const handleUpdateExercise = async (id: string, updatedExercise: NewExercise) => {
    try {
      const updated = await updateExercise(id, updatedExercise);
      setExercises(prev => prev.map(e => e.id === id ? updated : e));
    } catch (error) {
      console.error('Failed to update exercise:', error);
    }
  };

  const handleDeleteExercise = async (id: string) => {
    try {
      await deleteExercise(id);
      setExercises(prev => prev.filter(e => e.id !== id));
    } catch (error) {
      console.error('Failed to delete exercise:', error);
    }
  };

  const handleDeleteClick = (exercise: Exercise) => {
    setExerciseToDelete(exercise);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (exerciseToDelete) {
      await handleDeleteExercise(exerciseToDelete.id);
      setIsDeleteDialogOpen(false);
      setExerciseToDelete(null);
    }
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

      <ExerciseList 
        exercises={currentItems}
        onView={handleViewExercise}
        onEdit={handleEditExercise}
        onDelete={handleDeleteExercise}
        className={styles.list}
        itemClassName={styles.listItem}
        editButtonClassName={styles.editButton}
        deleteButtonClassName={styles.deleteButton}
      />

      <Modal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)}>
        {viewingExercise && (
          <ExerciseView
            exercise={viewingExercise}
            onEdit={() => {
              setIsViewModalOpen(false);
              handleEditExercise(viewingExercise);
            }}
            onClose={() => setIsViewModalOpen(false)}
          />
        )}
      </Modal>

      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)}>
        {selectedExercise && (
          <ExerciseForm
            exercise={selectedExercise}
            onSubmit={(updatedExercise) => {
              handleUpdateExercise(selectedExercise.id, updatedExercise);
              setIsEditModalOpen(false);
            }}
            onCancel={() => setIsEditModalOpen(false)}
            showPreviews={showPreviews}
          />
        )}
      </Modal>

      <Modal isOpen={isAddingExercise} onClose={() => setIsAddingExercise(false)}>
        <ExerciseForm
          onSubmit={(newExercise) => {
            handleAddExercise(newExercise);
            setIsAddingExercise(false);
          }}
          onCancel={() => setIsAddingExercise(false)}
          showPreviews={showPreviews}
        />
      </Modal>

      <Pagination 
        itemsPerPage={itemsPerPage}
        totalItems={filteredExercises.length}
        paginate={setCurrentPage}
        currentPage={currentPage}
        className={styles.pagination}
      />

      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        message={`Are you sure you want to delete the exercise "${exerciseToDelete?.name}"?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsDeleteDialogOpen(false)}
      />

    </div>
  );
};

export default ExerciseManager;
