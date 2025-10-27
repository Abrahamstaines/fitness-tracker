import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { WorkoutLogger } from '../components/WorkoutLogger';
import { DietLogger } from '../components/DietLogger';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Calendar } from 'lucide-react';

interface Workout {
  id: string;
  exercise_name: string;
  sets: number;
  reps: number;
  weight_kg: number;
  created_at: string;
}

interface Diet {
  id: string;
  food_item: string;
  calories: number;
  protein_g: number;
  created_at: string;
}

export function Dashboard() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [dietEntries, setDietEntries] = useState<Diet[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return;

      const [workoutsResponse, dietResponse] = await Promise.all([
        supabase
          .from('workouts')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true }),
        supabase
          .from('diet')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true }),
      ]);

      if (workoutsResponse.data) setWorkouts(workoutsResponse.data);
      if (dietResponse.data) setDietEntries(dietResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const workoutChartData = workouts.reduce((acc: any[], workout) => {
    const date = new Date(workout.created_at).toLocaleDateString();
    const existingEntry = acc.find(entry => entry.date === date && entry.exercise === workout.exercise_name);

    if (existingEntry) {
      existingEntry.weight = workout.weight_kg;
    } else {
      acc.push({
        date,
        exercise: workout.exercise_name,
        weight: workout.weight_kg,
      });
    }

    return acc;
  }, []);

  const dietChartData = dietEntries.reduce((acc: any[], entry) => {
    const date = new Date(entry.created_at).toLocaleDateString();
    const existingEntry = acc.find(item => item.date === date);

    if (existingEntry) {
      existingEntry.calories += entry.calories;
      existingEntry.protein += entry.protein_g;
    } else {
      acc.push({
        date,
        calories: entry.calories,
        protein: entry.protein_g,
      });
    }

    return acc;
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-gray-50 to-green-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Fitness Dashboard</h1>
          <p className="text-gray-600">Track your progress and stay motivated</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <WorkoutLogger onWorkoutAdded={fetchData} />
          <DietLogger onDietAdded={fetchData} />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Workout Progress</h2>
              </div>

              {workoutChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={workoutChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="date"
                      stroke="#6b7280"
                      style={{ fontSize: '12px' }}
                    />
                    <YAxis
                      stroke="#6b7280"
                      style={{ fontSize: '12px' }}
                      label={{ value: 'Weight (kg)', angle: -90, position: 'insideLeft' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="weight"
                      stroke="#2563eb"
                      strokeWidth={2}
                      dot={{ fill: '#2563eb', r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No workout data yet. Start logging your workouts!</p>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-green-100 p-2 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Nutrition Progress</h2>
              </div>

              {dietChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dietChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="date"
                      stroke="#6b7280"
                      style={{ fontSize: '12px' }}
                    />
                    <YAxis
                      stroke="#6b7280"
                      style={{ fontSize: '12px' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                      }}
                    />
                    <Legend />
                    <Bar dataKey="calories" fill="#10b981" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="protein" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No diet data yet. Start logging your meals!</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
