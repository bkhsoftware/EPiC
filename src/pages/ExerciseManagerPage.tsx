import React from 'react';
import ExerciseManager from '../components/ExerciseManager/ExerciseManager';

interface ExerciseManagerPageProps {
  showPreviews: boolean;
}

const ExerciseManagerPage: React.FC<ExerciseManagerPageProps> = ({ showPreviews }) => {
  return (
    <div>
      <h2>Exercise Manager</h2>
      <ExerciseManager showPreviews={showPreviews} />
    </div>
  );
};

export default ExerciseManagerPage;
