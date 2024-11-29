// src/types/index.ts

export enum Difficulty {
  Beginner = 'beginner',
  Intermediate = 'intermediate',
  Advanced = 'advanced',
  Expert = 'expert',
  Elite = 'elite',
  Master = 'master'
}

export enum Gender {
  Male = 'male',
  Female = 'female',
  Other = 'other'
}

export enum Goal {
  WeightLoss = 'weight loss',
  MuscleGain = 'muscle gain',
  Endurance = 'endurance',
  Flexibility = 'flexibility'
}

export enum ExerciseType {
  Strength = 'strength',
  Cardio = 'cardio',
  Flexibility = 'flexibility',
  Balance = 'balance',
  Endurance = 'endurance',
  Power = 'power',
  Agility = 'agility',
  HIIT = 'hiit',
  Rehabilitation = 'rehabilitation',
  CoreStability = 'core stability',
  MetabolicConditioning = 'metabolic conditioning'
}

export enum Discipline {
  Powerlifting = 'powerlifting',
  Bodybuilding = 'bodybuilding',
  Strongman = 'strongman',
  OlympicWeightlifting = 'olympic weightlifting',
  CrossFit = 'crossfit',
  Calisthenics = 'calisthenics',
  Parkour = 'parkour',
  Gymnastics = 'gymnastics',
  TRXSuspensionTraining = 'trx suspension training',
  AnimalFlow = 'animal flow',
  Running = 'running',
  Cycling = 'cycling',
  Rowing = 'rowing',
  Swimming = 'swimming',
  Spinning = 'spinning',
  Hiking = 'hiking',
  HIIT = 'hiit',
  Yoga = 'yoga',
  Pilates = 'pilates',
  TaiChi = 'tai chi',
  Qigong = 'qigong',
  Boxing = 'boxing',
  Kickboxing = 'kickboxing',
  MuayThai = 'muay thai',
  BrazilianJiuJitsu = 'brazilian jiu-jitsu',
  Wrestling = 'wrestling',
  Judo = 'judo',
  Taekwondo = 'taekwondo',
  Karate = 'karate',
  Zumba = 'zumba',
  Ballet = 'ballet',
  Jazzercise = 'jazzercise',
  HipHopDance = 'hip hop dance',
  Football = 'football',
  Basketball = 'basketball',
  Tennis = 'tennis',
  Rugby = 'rugby',
  Volleyball = 'volleyball',
  RockClimbing = 'rock climbing',
  Skiing = 'skiing',
  Snowboarding = 'snowboarding',
  Surfing = 'surfing',
  Physiotherapy = 'physiotherapy',
  FunctionalMovementSystems = 'functional movement systems',
  FunctionalFitness = 'functional fitness',
  Barre = 'barre',
  IntervalTraining = 'interval training'
}

export enum MuscleGroup {
  Chest = 'chest',
  Back = 'back',
  Shoulders = 'shoulders',
  Biceps = 'biceps',
  Triceps = 'triceps',
  Forearms = 'forearms',
  Neck = 'neck',
  Quads = 'quads',
  Hamstrings = 'hamstrings',
  Glutes = 'glutes',
  Calves = 'calves',
  HipFlexors = 'hip flexors',
  Adductors = 'adductors',
  Abductors = 'abductors',
  Abs = 'abs',
  Obliques = 'obliques',
  TransverseAbdominis = 'transverse abdominis',
  LowerBack = 'lower back',
  Diaphragm = 'diaphragm',
  FullBody = 'full body'
}

export enum Equipment {
  Barbell = 'barbell',
  Dumbbell = 'dumbbell',
  Kettlebell = 'kettlebell',
  WeightPlates = 'weight plates',
  MedicineBall = 'medicine ball',
  Sandbag = 'sandbag',
  CableMachine = 'cable machine',
  SmithMachine = 'smith machine',
  LegPress = 'leg press',
  LatPulldown = 'lat pulldown',
  PecDeck = 'pec deck',
  SeatedRowMachine = 'seated row machine',
  Treadmill = 'treadmill',
  StationaryBike = 'stationary bike',
  Elliptical = 'elliptical',
  RowingMachine = 'rowing machine',
  StairClimber = 'stair climber',
  SkiErg = 'skierg',
  PullUpBar = 'pull-up bar',
  DipBar = 'dip bar',
  ResistanceBands = 'resistance bands',
  TRX = 'trx',
  GymnasticRings = 'gymnastic rings',
  Parallettes = 'parallettes',
  BattleRopes = 'battle ropes',
  PlyoBox = 'plyo box',
  JumpRope = 'jump rope',
  FoamRoller = 'foam roller',
  MassageBall = 'massage ball',
  PercussiveTherapyDevice = 'percussive therapy device',
  StabilityBall = 'stability ball',
  BalanceBoard = 'balance board',
  BosuBall = 'bosu ball',
  WeightliftingBelt = 'weightlifting belt',
  Chalk = 'chalk',
  WristWraps = 'wrist wraps',
  AnkleWeights = 'ankle weights',
  LiftingStraps = 'lifting straps',
  WeightedVest = 'weighted vest',
  AgilityLadder = 'agility ladder',
  Sleds = 'sleds',
  SquatRack = 'squat rack',
  None = 'none'
}

export interface UserProfile {
  id?: string;
  name: string;
  age: number;
  gender: Gender;
  height: number;
  weight: number;
  difficulty: Difficulty;
  goals: Goal[];
  preferredExerciseTypes: ExerciseType[];
  limitations: string[];
  workoutDaysPerWeek: number;
  availableEquipment: string[];
  targetedMuscleGroups?: MuscleGroup[];
}

export interface UserProfileFormState extends UserProfile {
  targetedMuscleGroups: MuscleGroup[]; // Make it required in form
}

export interface Variation {
  name: string;
  description: string;
}

export interface ExerciseParameters {
  sets?: number;
  repsPerSet?: number;
  restBetweenSets?: number; // in seconds
  duration?: number; // in minutes
  intensity: number; // 0 to 1
}

export interface Exercise {
  id: string;
  name: string;
  description: string;
  discipline: Discipline;
  primaryType: ExerciseType;
  secondaryTypes: ExerciseType[];
  primaryMuscleGroup: MuscleGroup;
  secondaryMuscleGroups: MuscleGroup[];
  requiredEquipment: Equipment[];
  difficulty: Difficulty;
  instructions: string[];
  durationInMinutes: number;
  caloriesBurnedPerMinute: number;
  wikiLink?: string;
  videoUrl?: string;
  imageUrl?: string;
  benefits: string[];
  variations: Variation[];
  tags: string[];
  createdBy: string;
  lastModified?: Date;
  parameters?: ExerciseParameters;
}

export interface WorkoutDay {
  dayOfWeek: string;
  exercises: Exercise[];
  targetMuscleGroups: MuscleGroup[];
  totalVolume: number;
}

export interface WorkoutPlan {
  id?: string;
  name: string;
  days: WorkoutDay[];
  week: number;
  intensity: number;
  targetMuscleGroups: MuscleGroup[];
}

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

export interface ProgramGenerationControls {
  exercisesPerSession: number;     // How many exercises per workout session
  varietyPreference: number;       // 0-1, how much variety between sessions
  intensityPreference: number;     // 0-1, preferred workout intensity
  strengthFocus: number;           // 0-1, preference for strength vs cardio
  sessionDuration: number;         // Desired session duration in minutes
  restPeriods: number;            // Preferred rest period between sets
  setsPreference: {
    min: number;
    max: number;
  };
  repsPreference: {
    min: number;
    max: number;
  };
}

export interface WorkoutGenerationParams {
  userProfile: UserProfile;
  selectedMuscleGroups: MuscleGroup[];
  availableExercises: Exercise[];
  exercisesPerSession: number;
  varietyPreference: number;
  intensityPreference: number;
  strengthFocus: number;
  sessionDuration: number;
  restPeriods: number;
  setsPreference: {
    min: number;
    max: number;
  };
  repsPreference: {
    min: number;
    max: number;
  };
}

export interface ExerciseParameters {
  sets?: number;
  repsPerSet?: number;
  restBetweenSets?: number;
  duration?: number;
  intensity: number;
}

export interface DayWorkoutParams {
  userProfile: UserProfile;
  availableExercises: Exercise[];
  dayTargets: MuscleGroup[];
  baseIntensity: number;
  dayIndex: number;
  strengthExerciseCount: number;
  cardioExerciseCount: number;
  strengthTime: number;
  cardioTime: number;
  setsPreference: {
    min: number;
    max: number;
  };
  repsPreference: {
    min: number;
    max: number;
  };
  varietyPreference: number;
}

export interface ProgramControlsProps {
  defaultValues: ProgramGenerationControls;
  onControlsChange: (values: ProgramGenerationControls) => void;
}

export interface GeneratorResult {
  plan: WorkoutPlan;
  debug: {
    params: WorkoutGenerationParams;
    workoutDays: string[];
    baseIntensity: number;
    generatedDays: Array<{
      dayOfWeek: string;
      targets: MuscleGroup[];
      exercises: string[];
    }>;
  };
}

export type NewUserProfile = Omit<UserProfile, 'id'>;
export type NewExercise = Omit<Exercise, 'id'>;
