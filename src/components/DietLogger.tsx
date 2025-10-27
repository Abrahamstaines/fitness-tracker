import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Apple } from 'lucide-react';

interface DietLoggerProps {
  onDietAdded: () => void;
}

export function DietLogger({ onDietAdded }: DietLoggerProps) {
  const [foodItem, setFoodItem] = useState('');
  const [calories, setCalories] = useState('');
  const [proteinG, setProteinG] = useState('');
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
        .from('diet')
        .insert([
          {
            user_id: user.id,
            food_item: foodItem,
            calories: parseInt(calories),
            protein_g: parseFloat(proteinG),
          },
        ]);

      if (insertError) throw insertError;

      setSuccess(true);
      setFoodItem('');
      setCalories('');
      setProteinG('');
      onDietAdded();

      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to log diet entry');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
      <div className="flex items-center space-x-3 mb-6">
        <div className="bg-green-100 p-2 rounded-lg">
          <Apple className="w-5 h-5 text-green-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Log Diet</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
            Diet entry logged successfully!
          </div>
        )}

        <div>
          <label htmlFor="food-item" className="block text-sm font-medium text-gray-700 mb-1">
            Food Item
          </label>
          <input
            id="food-item"
            type="text"
            required
            value={foodItem}
            onChange={(e) => setFoodItem(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all outline-none"
            placeholder="e.g., Grilled Chicken Breast"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="calories" className="block text-sm font-medium text-gray-700 mb-1">
              Calories
            </label>
            <input
              id="calories"
              type="number"
              required
              min="0"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all outline-none"
              placeholder="250"
            />
          </div>

          <div>
            <label htmlFor="protein" className="block text-sm font-medium text-gray-700 mb-1">
              Protein (g)
            </label>
            <input
              id="protein"
              type="number"
              required
              min="0"
              step="0.1"
              value={proteinG}
              onChange={(e) => setProteinG(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all outline-none"
              placeholder="30"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-600 text-white py-2.5 rounded-lg font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>{loading ? 'Logging...' : 'Log Diet Entry'}</span>
        </button>
      </form>
    </div>
  );
}
