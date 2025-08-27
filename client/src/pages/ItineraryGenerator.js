import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation } from 'react-query';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';

const ItineraryGenerator = () => {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [selectedInterests, setSelectedInterests] = useState([]);

  const generateMutation = useMutation(
    (data) => axios.post('/api/itineraries/generate', data),
    {
      onSuccess: (response) => {
        toast.success('Itinerary generated successfully!');
        navigate(`/itinerary/${response.data._id}`);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to generate itinerary');
      }
    }
  );

  const travelStyles = [
    'adventure', 'luxury', 'budget', 'cultural', 'relaxation', 'family', 'romantic'
  ];

  const interests = [
    'food', 'history', 'nature', 'nightlife', 'shopping', 'art', 'sports', 'wellness'
  ];

  const groupTypes = [
    'solo', 'couple', 'family', 'friends', 'group'
  ];

  const handleInterestToggle = (interest) => {
    setSelectedInterests(prev => 
      prev.includes(interest) 
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const onSubmit = (data) => {
    const formData = {
      ...data,
      interests: selectedInterests,
      budget: {
        min: parseInt(data.budgetMin),
        max: parseInt(data.budgetMax)
      },
      duration: parseInt(data.duration)
    };
    
    delete formData.budgetMin;
    delete formData.budgetMax;
    
    generateMutation.mutate(formData);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Generate Your Perfect Trip
        </h1>
        <p className="text-lg text-gray-600">
          Tell us about your preferences and let our AI create a personalized itinerary for you.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card max-w-2xl mx-auto">
        {/* Destination */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Destination Country *
          </label>
          <input
            type="text"
            {...register('country', { required: 'Country is required' })}
            className="input-field"
            placeholder="e.g., Japan, Italy, Thailand"
          />
          {errors.country && (
            <p className="text-red-500 text-sm mt-1">{errors.country.message}</p>
          )}
        </div>

        {/* Duration */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Trip Duration (days) *
          </label>
          <input
            type="number"
            min="1"
            max="30"
            {...register('duration', { 
              required: 'Duration is required',
              min: { value: 1, message: 'Minimum 1 day' },
              max: { value: 30, message: 'Maximum 30 days' }
            })}
            className="input-field"
            placeholder="7"
          />
          {errors.duration && (
            <p className="text-red-500 text-sm mt-1">{errors.duration.message}</p>
          )}
        </div>

        {/* Travel Style */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Travel Style *
          </label>
          <select
            {...register('travelStyle', { required: 'Travel style is required' })}
            className="input-field"
          >
            <option value="">Select travel style</option>
            {travelStyles.map(style => (
              <option key={style} value={style}>
                {style.charAt(0).toUpperCase() + style.slice(1)}
              </option>
            ))}
          </select>
          {errors.travelStyle && (
            <p className="text-red-500 text-sm mt-1">{errors.travelStyle.message}</p>
          )}
        </div>

        {/* Group Type */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Group Type *
          </label>
          <select
            {...register('groupType', { required: 'Group type is required' })}
            className="input-field"
          >
            <option value="">Select group type</option>
            {groupTypes.map(type => (
              <option key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
          {errors.groupType && (
            <p className="text-red-500 text-sm mt-1">{errors.groupType.message}</p>
          )}
        </div>

        {/* Interests */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Interests (select all that apply)
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {interests.map(interest => (
              <button
                key={interest}
                type="button"
                onClick={() => handleInterestToggle(interest)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedInterests.includes(interest)
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {interest.charAt(0).toUpperCase() + interest.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Budget */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Budget Range (USD per person) *
          </label>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <input
                type="number"
                min="0"
                {...register('budgetMin', { 
                  required: 'Minimum budget is required',
                  min: { value: 0, message: 'Budget must be positive' }
                })}
                className="input-field"
                placeholder="Min budget"
              />
              {errors.budgetMin && (
                <p className="text-red-500 text-sm mt-1">{errors.budgetMin.message}</p>
              )}
            </div>
            <div>
              <input
                type="number"
                min="0"
                {...register('budgetMax', { 
                  required: 'Maximum budget is required',
                  min: { value: 0, message: 'Budget must be positive' }
                })}
                className="input-field"
                placeholder="Max budget"
              />
              {errors.budgetMax && (
                <p className="text-red-500 text-sm mt-1">{errors.budgetMax.message}</p>
              )}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={generateMutation.isLoading}
          className="btn-primary w-full flex items-center justify-center"
        >
          {generateMutation.isLoading ? (
            <>
              <Loader2 className="animate-spin h-4 w-4 mr-2" />
              Generating Itinerary...
            </>
          ) : (
            'Generate My Trip'
          )}
        </button>
      </form>
    </div>
  );
};

export default ItineraryGenerator;