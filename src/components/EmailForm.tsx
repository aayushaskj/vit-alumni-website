import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, COLLECTIONS, isFirebaseConfigured } from '../lib/firebase';

const EmailForm: React.FC = () => {
  const [email, setEmail] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage(null);

    const trimmed = email.trim();
    if (!trimmed) {
      setMessage({ type: 'error', text: 'Please enter an email address' });
      return;
    }
    if (!isFirebaseConfigured) {
      setMessage({ type: 'error', text: 'Firebase is not configured yet.' });
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, COLLECTIONS.EMAIL_SUBSCRIPTIONS), {
        email: trimmed,
        createdAt: serverTimestamp(),
      });
      setMessage({ type: 'success', text: 'Thanks — you\'re on the list!' });
      setEmail('');
    } catch (err) {
      console.error('Error saving email:', err);
      setMessage({ type: 'error', text: 'Failed to save email. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Subscribe to Newsletter</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            disabled={isSubmitting}
          />
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting ? 'Submitting…' : 'Subscribe'}
        </button>
        {message && (
          <p
            className={`text-sm ${
              message.type === 'success' ? 'text-green-700' : 'text-red-700'
            }`}
          >
            {message.text}
          </p>
        )}
      </form>
    </div>
  );
};

export default EmailForm;
