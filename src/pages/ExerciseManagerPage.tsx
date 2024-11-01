import React from 'react';
import ExerciseManager from '../components/ExerciseManager/ExerciseManager';
import DatabaseDebugPanel from '../components/DatabaseDebugPanel';

interface ExerciseManagerPageProps {
  showPreviews: boolean;
}

const ExerciseManagerPage: React.FC<ExerciseManagerPageProps> = ({ showPreviews }) => {
  return (
    <div>
      <h2>Exercise Manager</h2>
      <DatabaseDebugPanel />
      <ExerciseManager showPreviews={showPreviews} />
    </div>
  );
};

export default ExerciseManagerPage;
