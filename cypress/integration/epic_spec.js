// cypress/integration/epic_spec.js

describe('EPiC E2E Tests', () => {
  beforeEach(() => {
    cy.visit('http://localhost:3000');
  });

  it('navigates through main pages', () => {
    cy.contains('Exercise Manager').click();
    cy.url().should('include', '/exercises');
    cy.contains('Exercise Programmer').click();
    cy.url().should('include', '/programmer');
    cy.contains('User Profile').click();
    cy.url().should('include', '/profile');
  });

  it('creates a user profile', () => {
    cy.visit('http://localhost:3000/profile');
    cy.get('input[name="name"]').type('John Doe');
    cy.get('input[name="age"]').type('30');
    cy.get('select[name="gender"]').select('male');
    cy.get('input[name="height"]').type('180');
    cy.get('input[name="weight"]').type('75');
    cy.get('select[name="fitnessLevel"]').select('intermediate');
    cy.get('select[name="goals"]').select(['weight loss', 'muscle gain']);
    cy.get('button[type="submit"]').click();
    cy.contains('Welcome back, John Doe!').should('be.visible');
  });

  it('adds a new exercise', () => {
    cy.visit('http://localhost:3000/exercises');
    cy.contains('Add New Exercise').click();
    cy.get('input[name="name"]').type('Push-up');
    cy.get('textarea[name="description"]').type('Basic push-up exercise');
    cy.get('input[name="muscleGroups"]').type('Chest, Triceps');
    cy.get('select[name="difficulty"]').select('beginner');
    cy.get('select[name="type"]').select('strength');
    cy.get('input[name="durationInMinutes"]').type('5');
    cy.get('input[name="caloriesBurnedPerMinute"]').type('10');
    cy.get('button[type="submit"]').click();
    cy.contains('Push-up').should('be.visible');
  });

  it('generates a workout plan', () => {
    cy.visit('http://localhost:3000/programmer');
    cy.contains('Generate Workout Plan').click();
    cy.contains('Your Workout Plan').should('be.visible');
  });
});
