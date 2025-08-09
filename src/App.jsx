import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChefHat, Loader2, Salad } from 'lucide-react';
import DOMPurify from 'dompurify';
import { marked } from 'marked';

// Main application component
export default function App() {
  // State for storing the generated meal plan, loading status, errors, and user input
  const [mealPlan, setMealPlan] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // State variables for personalized user data
  const [gender, setGender] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [bodyGoals, setBodyGoals] = useState('');

  // Function to call the Gemini API and generate a personalized meal plan
  const generateMealPlan = async () => {
    // Clear previous state and show loading indicator
    setLoading(true);
    setError('');
    setMealPlan('');

    // Basic validation to ensure all fields are filled
    if (gender.trim() === '' || height.trim() === '' || weight.trim() === '' || bodyGoals.trim() === '') {
      setError('Please fill in all fields to generate a meal plan.');
      setLoading(false);
      return;
    }

    // IMPORTANT: Paste your API key here for local development.
    const apiKey = "AIzaSyDNKu3ZTGpFHRp5oqLJjEw4MEElicFM95g"; // <--- PASTE YOUR API KEY HERE

    if (!apiKey) {
      setError('An API key is required for this app to work. Please add it to the code.');
      setLoading(false);
      return;
    }

    // Construct a clear and concise prompt based on all user inputs
    const fullPrompt = `
      Create a detailed and healthy 7-day (weekly) meal plan.
      The meal plan should be tailored for a person with the following details:
      - Gender: ${gender}
      - Height: ${height}
      - Weight: ${weight}
      - Body Goals: ${bodyGoals}
      
      The plan should include breakfast, lunch, dinner, and a snack for each day.
      Include a short description for each meal.
      Use healthy and balanced ingredients.
      Format the output using Markdown with headings for each day and bullet points for each meal.
    `;

    const chatHistory = [{ role: "user", parts: [{ text: fullPrompt }] }];
    const payload = {
      contents: chatHistory,
      generationConfig: {
        responseMimeType: "text/plain", // Request a Markdown response
      }
    };

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        // Handle HTTP errors, including 403 Forbidden
        const errorText = response.status === 403
          ? 'API call failed: 403 Forbidden. There may be an issue with API authorization. Please check your key.'
          : `API returned an error: ${response.status} ${response.statusText}.`;
        console.error(errorText);
        setError(errorText);
        return;
      }
      
      const result = await response.json();
      
      if (result.candidates && result.candidates.length > 0 &&
          result.candidates[0].content && result.candidates[0].content.parts &&
          result.candidates[0].content.parts.length > 0) {
        const markdown = result.candidates[0].content.parts[0].text;
        // Use marked and DOMPurify to safely convert markdown to HTML
        const safeHtml = DOMPurify.sanitize(marked.parse(markdown));
        setMealPlan(safeHtml);
      } else {
        setError('The API response was unexpected. Please try again with a different topic.');
      }
    } catch (e) {
      // Catch network errors
      console.error('An unhandled error occurred:', e);
      setError('A network error occurred. Please check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen flex items-center justify-center p-4 font-sans">
      <div className="bg-white rounded-3xl shadow-xl p-8 max-w-lg w-full transform transition-all duration-300 hover:shadow-2xl">
        {/* Header Section */}
        <div className="flex items-center space-x-3 text-emerald-600 mb-6">
          <ChefHat size={32} />
          <h1 className="text-3xl font-bold text-gray-800">Weekly Meal Plan Generator</h1>
        </div>

        {/* Input Form for Personal Details */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="gender" className="block text-gray-700 text-sm font-medium mb-2">Gender</label>
            <input
              type="text"
              id="gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              placeholder="e.g., Male, Female"
            />
          </div>
          <div>
            <label htmlFor="height" className="block text-gray-700 text-sm font-medium mb-2">Height (e.g., 5'10" or 178cm)</label>
            <input
              type="text"
              id="height"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              placeholder="e.g., 5'10''"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <label htmlFor="weight" className="block text-gray-700 text-sm font-medium mb-2">Weight (e.g., 180 lbs or 82 kg)</label>
            <input
              type="text"
              id="weight"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              placeholder="e.g., 180 lbs"
            />
          </div>
          <div>
            <label htmlFor="bodyGoals" className="block text-gray-700 text-sm font-medium mb-2">Body Goals</label>
            <input
              type="text"
              id="bodyGoals"
              value={bodyGoals}
              onChange={(e) => setBodyGoals(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              placeholder="e.g., lose weight, gain muscle"
            />
          </div>
        </div>

        {/* Action Button */}
        <div className="mb-6">
          <motion.button
            onClick={generateMealPlan}
            disabled={loading}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`w-full p-4 rounded-xl shadow-md transition-colors duration-200 flex items-center justify-center space-x-2 font-semibold ${
              loading ? 'bg-emerald-200 text-emerald-700' : 'bg-emerald-500 text-white'
            }`}
          >
            {loading ? (
              <>
                <Loader2 size={24} className="animate-spin" />
                <span>Generating Meal Plan...</span>
              </>
            ) : (
              <>
                <Salad size={24} />
                <span>Generate Meal Plan</span>
              </>
            )}
          </motion.button>
        </div>

        {/* Results Section */}
        <div className="relative min-h-[200px]">
          <AnimatePresence>
            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center flex-col text-gray-500"
              >
                <Loader2 size={48} className="animate-spin text-emerald-500" />
                <p className="mt-4 text-center">Creating a delicious plan for you...</p>
              </motion.div>
            )}
            {error && !loading && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="text-red-500 text-center p-4 rounded-xl bg-red-50 border border-red-200"
              >
                {error}
              </motion.div>
            )}
            {!loading && mealPlan && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 shadow-inner overflow-y-auto max-h-[500px]"
              >
                <div 
                  className="prose prose-emerald max-w-none text-gray-800"
                  dangerouslySetInnerHTML={{ __html: mealPlan }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
