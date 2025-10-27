import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Dumbbell } from 'lucide-react';

interface WorkoutLoggerProps {
  onWorkoutAdded: () => void;
}

export function WorkoutLogger({ onWorkoutAdded }: WorkoutLoggerProps) {
  const [exerciseName, setExerciseName] = useState('');
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) throw new Error('No user found');

      const { error: insertError } = await supabase
        .from('workouts')
        .insert([
          {
            user_id: user.id,
            exercise_name: exerciseName,
            sets: parseInt(sets),
            reps: parseInt(reps),
            weight_kg: parseFloat(weightKg),
          },
        ]);

      if (insertError) throw insertError;

      setSuccess(true);
      setExerciseName('');
      setSets('');
      setReps('');
      setWeightKg('');
      onWorkoutAdded();

      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to log workout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
      <div className="flex items-center space-x-3 mb-6">
        <div className="bg-blue-100 p-2 rounded-lg">
          <Dumbbell className="w-5 h-5 text-blue-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Log Workout</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
            Workout logged successfully!
          </div>
        )}

        <div>
          <label htmlFor="exercise-name" className="block text-sm font-medium text-gray-700 mb-1">
            Exercise Name
          </label>
          <input
            id="exercise-name"
            type="text"
            required
            value={exerciseName}
            onChange={(e) => setExerciseName(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
            placeholder="e.g., Bench Press"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label htmlFor="sets" className="block text-sm font-medium text-gray-700 mb-1">
              Sets
            </label>
            <input
              id="sets"
              type="number"
              required
              min="1"
              value={sets}
              onChange={(e) => setSets(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
              placeholder="3"
            />
          </div>

          <div>
            <label htmlFor="reps" className="block text-sm font-medium text-gray-700 mb-1">
              Reps
            </label>
            <input
              id="reps"
              type="number"
              required
              min="1"
              value={reps}
              onChange={(e) => setReps(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
              placeholder="10"
            />
          </div>

          <div>
            <label htmlFor="weight" className="block text-sm font-medium text-gray-700 mb-1">
              Weight (kg)
            </label>
            <input
              id="weight"
              type="number"
              required
              min="0"
              step="0.5"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
              placeholder="50"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>{loading ? 'Logging...' : 'Log Workout'}</span>
        </button>
      </form>
    </div>
  );
}
