import React from 'react';
import ProgramGenerator from '../components/ExerciseProgrammer/ProgramGenerator';

const ExerciseProgrammer: React.FC = () => {
  return (
    <div>
      <h2>Exercise Programmer</h2>
      <p>Generate personalized workout programs based on your profile and goals.</p>
      <ProgramGenerator />
    </div>
  );
};

export default ExerciseProgrammer;
