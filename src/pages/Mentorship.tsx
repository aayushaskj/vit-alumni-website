import React, { useState } from 'react';
import { ArrowLeft, Clock, Bell, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db, COLLECTIONS, isFirebaseConfigured } from '../lib/firebase';

const Mentorship: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();

    setMessage('');
    setError('');
    setIsSuccess(false);

    if (!trimmed) {
      setError('Please enter your email address');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      setError('Please enter a valid email address');
      return;
    }
    if (!isFirebaseConfigured) {
      setError('Firebase is not configured yet.');
      return;
    }

    setLoading(true);
    try {
      const subsCollection = collection(db, COLLECTIONS.MENTORSHIP_SUBSCRIPTIONS);
      // Check for duplicate email
      const existing = await getDocs(query(subsCollection, where('email', '==', trimmed)));
      if (!existing.empty) {
        setError('This email is already subscribed for updates!');
        return;
      }
      await addDoc(subsCollection, {
        email: trimmed,
        createdAt: serverTimestamp(),
      });
      setIsSuccess(true);
      setMessage("Thank you! We'll notify you when the mentorship program launches.");
      setEmail('');
    } catch (err) {
      console.error('Subscription error:', err);
      setError('Unable to subscribe right now. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    if (message || error) {
      setMessage('');
      setError('');
      setIsSuccess(false);
    }
  };

  return (
    <>
      <section className="bg-gradient-to-r from-primary-700 to-primary-800 text-white py-16">
        <div className="container-custom">
          <h1 className="text-3xl md:text-4xl font-bold mb-4 text-white">
            Alumni Mentorship Program
          </h1>
          <p className="text-xl text-white font-medium">
            Connect with experienced alumni or guide the next generation of VITians
          </p>
        </div>
      </section>

      <section className="py-16 bg-white min-h-[60vh] flex items-center justify-center">
        <div className="container-custom">
          <div className="text-center max-w-2xl mx-auto">
            <div className="mb-8">
              <Clock size={80} className="mx-auto mb-6 text-primary-300" />
              <h2 className="text-4xl font-bold mb-4 text-primary-800">Coming Soon</h2>
              <p className="text-xl text-neutral-600 mb-8">
                We're working hard to bring you an amazing mentorship program that will connect VIT
                alumni with students and young professionals for guidance, career development, and
                knowledge sharing.
              </p>
            </div>

            <div className="bg-neutral-50 rounded-lg p-8 mb-8">
              <h3 className="text-2xl font-semibold mb-4 text-primary-700">What to Expect</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                {[
                  { title: 'Mentor Matching', desc: 'Get paired with experienced alumni in your field' },
                  { title: 'Career Guidance', desc: 'Receive personalized advice for your career journey' },
                  { title: 'Skill Development', desc: 'Learn new skills and enhance existing ones' },
                  { title: 'Networking', desc: 'Build valuable connections within the VIT community' },
                ].map(({ title, desc }) => (
                  <div key={title} className="flex items-start">
                    <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 mr-3 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-neutral-800">{title}</h4>
                      <p className="text-neutral-600 text-sm">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-primary-50 border border-primary-200 rounded-lg p-6 mb-8">
              <div className="flex items-center justify-center mb-4">
                <Bell size={24} className="text-primary-600 mr-2" />
                <h3 className="text-lg font-semibold text-primary-800">Get Notified</h3>
              </div>
              <p className="text-primary-700 mb-4">
                Want to be the first to know when our mentorship program launches?
              </p>
              <form onSubmit={handleSubscribe} className="max-w-md mx-auto">
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    value={email}
                    onChange={handleEmailChange}
                    placeholder="Enter your email"
                    className={`flex-1 px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 disabled:cursor-not-allowed ${
                      error ? 'border-red-300 focus:ring-red-500' : 'border-primary-300'
                    }`}
                    disabled={loading}
                    autoComplete="email"
                    required
                  />
                  <button
                    type="submit"
                    disabled={loading || !email.trim()}
                    className="btn btn-primary whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Subscribing…' : 'Notify Me'}
                  </button>
                </div>

                {isSuccess && message && (
                  <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-md flex items-start">
                    <div className="text-green-600 mr-2">✓</div>
                    <p className="text-sm text-green-700">{message}</p>
                  </div>
                )}

                {error && (
                  <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md flex items-start">
                    <AlertCircle size={16} className="text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                )}
              </form>
            </div>

            <Link
              to="/"
              className="inline-flex items-center text-primary-600 hover:text-primary-700 font-medium"
            >
              <ArrowLeft size={20} className="mr-2" />
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default Mentorship;
