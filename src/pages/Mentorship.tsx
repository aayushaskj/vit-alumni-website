import React, { useState } from 'react';
import { ArrowRight, CheckCircle, Users, UserCheck, MessageSquare, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

const Mentorship: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<'mentor' | 'mentee' | null>(null);

  const mentors = [
    {
      id: 1,
      name: 'Dr. Ravi Kumar',
      position: 'CTO at TechCorp',
      expertise: 'AI & Machine Learning',
      batch: '2005',
      image: 'https://randomuser.me/api/portraits/men/1.jpg',
    },
    {
      id: 2,
      name: 'Priya Sharma',
      position: 'Senior Product Manager at Google',
      expertise: 'Product Management',
      batch: '2010',
      image: 'https://randomuser.me/api/portraits/women/2.jpg',
    },
    {
      id: 3,
      name: 'Ajay Patel',
      position: 'Founder & CEO at HealthTech',
      expertise: 'Entrepreneurship',
      batch: '2008',
      image: 'https://randomuser.me/api/portraits/men/3.jpg',
    },
    {
      id: 4,
      name: 'Meera Singh',
      position: 'Investment Banker at JP Morgan',
      expertise: 'Finance & Investment',
      batch: '2012',
      image: 'https://randomuser.me/api/portraits/women/4.jpg',
    },
  ];

  return (
    <>
      <section className="bg-gradient-to-r from-primary-700 to-primary-800 text-white py-16">
        <div className="container-custom">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Alumni Mentorship Program</h1>
          <p className="text-xl text-white/80">
            Connect with experienced alumni or guide the next generation of VITians
          </p>
        </div>
      </section>

      {!selectedRole ? (
        <section className="py-16 bg-white">
          <div className="container-custom">
            <div className="text-center mb-16 max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold mb-4">Choose Your Path</h2>
              <p className="text-neutral-600">
                Whether you're looking to share your knowledge or seeking guidance for your career journey,
                the VIT Alumni Mentorship Program connects you with the right people.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <motion.div 
                className="card hover:shadow-lg cursor-pointer"
                whileHover={{ scale: 1.03 }}
                onClick={() => setSelectedRole('mentor')}
              >
                <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mb-6">
                  <UserCheck size={24} className="text-primary-600" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Become a Mentor</h3>
                <p className="text-neutral-600 mb-6">
                  Share your knowledge and experience with students and young alumni. Guide them in their career path and help them succeed.
                </p>
                <ul className="space-y-3 mb-6">
                  {['Share industry insights', 'Guide career development', 'Build leadership skills', 'Give back to the community'].map((item, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle size={18} className="text-primary-500 mr-2 mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <button className="btn btn-primary w-full">
                  Apply as Mentor <ArrowRight size={16} className="ml-2" />
                </button>
              </motion.div>

              <motion.div 
                className="card hover:shadow-lg cursor-pointer"
                whileHover={{ scale: 1.03 }}
                onClick={() => setSelectedRole('mentee')}
              >
                <div className="bg-secondary-100 w-16 h-16 rounded-full flex items-center justify-center mb-6">
                  <Users size={24} className="text-secondary-600" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Find a Mentor</h3>
                <p className="text-neutral-600 mb-6">
                  Connect with experienced alumni who can provide valuable guidance, feedback, and support for your career journey.
                </p>
                <ul className="space-y-3 mb-6">
                  {['Get personalized guidance', 'Expand professional network', 'Navigate career challenges', 'Accelerate skill development'].map((item, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle size={18} className="text-secondary-500 mr-2 mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <button className="btn bg-secondary-500 hover:bg-secondary-600 text-white w-full">
                  Find a Mentor <ArrowRight size={16} className="ml-2" />
                </button>
              </motion.div>
            </div>
          </div>
        </section>
      ) : (
        <>
          {selectedRole === 'mentor' && (
            <section className="py-12 bg-white">
              <div className="container-custom">
                <button 
                  className="text-primary-600 font-medium mb-8 inline-flex items-center"
                  onClick={() => setSelectedRole(null)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to options
                </button>

                <div className="bg-neutral-50 rounded-lg p-6 md:p-8 shadow-sm mb-10">
                  <h2 className="text-2xl font-bold mb-4">Become a Mentor</h2>
                  <p className="text-neutral-600 mb-6">
                    Share your knowledge and experience with VIT students and young alumni. As a mentor, you'll provide guidance,
                    support, and insights to help mentees navigate their education and career journeys.
                  </p>

                  <form className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                          Professional Experience (Years)
                        </label>
                        <select className="w-full p-3 border border-neutral-300 rounded-md">
                          <option value="">Select experience</option>
                          <option value="3-5">3-5 years</option>
                          <option value="5-10">5-10 years</option>
                          <option value="10+">10+ years</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                          Areas of Expertise
                        </label>
                        <select className="w-full p-3 border border-neutral-300 rounded-md">
                          <option value="">Select primary expertise</option>
                          <option value="technology">Technology</option>
                          <option value="business">Business</option>
                          <option value="engineering">Engineering</option>
                          <option value="science">Science</option>
                          <option value="healthcare">Healthcare</option>
                          <option value="finance">Finance</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                          Time Commitment
                        </label>
                        <select className="w-full p-3 border border-neutral-300 rounded-md">
                          <option value="">Select availability</option>
                          <option value="1-2">1-2 hours per month</option>
                          <option value="3-4">3-4 hours per month</option>
                          <option value="5+">5+ hours per month</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                          Preferred Mentorship Format
                        </label>
                        <select className="w-full p-3 border border-neutral-300 rounded-md">
                          <option value="">Select format</option>
                          <option value="one-on-one">One-on-one sessions</option>
                          <option value="group">Group mentoring</option>
                          <option value="project">Project-based mentoring</option>
                          <option value="mixed">Mixed formats</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">
                        Why do you want to be a mentor? (100-200 words)
                      </label>
                      <textarea 
                        className="w-full p-3 border border-neutral-300 rounded-md h-32"
                        placeholder="Share your motivation for becoming a mentor..."
                      ></textarea>
                    </div>

                    <div className="flex items-start">
                      <input 
                        type="checkbox" 
                        id="commitment" 
                        className="mt-1 mr-2"
                      />
                      <label htmlFor="commitment" className="text-sm text-neutral-700">
                        I understand the commitment required and agree to the mentorship program guidelines.
                        I will maintain professionalism and confidentiality in my interactions with mentees.
                      </label>
                    </div>

                    <button type="submit" className="btn btn-primary">
                      Submit Mentor Application
                    </button>
                  </form>
                </div>

                <div className="text-center mb-10">
                  <h3 className="text-xl font-semibold mb-4">What to Expect After Applying</h3>
                  <div className="flex flex-col md:flex-row gap-6 max-w-4xl mx-auto">
                    {[
                      { icon: <CheckCircle size={24} />, title: 'Application Review', text: 'Your application will be reviewed by the Alumni Association' },
                      { icon: <MessageSquare size={24} />, title: 'Orientation', text: 'Complete a brief mentor orientation session' },
                      { icon: <Users size={24} />, title: 'Matching', text: 'Get matched with mentees based on expertise and goals' },
                      { icon: <Calendar size={24} />, title: 'Begin Mentoring', text: 'Start your mentoring journey with scheduled sessions' },
                    ].map((step, index) => (
                      <div key={index} className="flex-1 flex flex-col items-center">
                        <div className="bg-primary-100 w-12 h-12 rounded-full flex items-center justify-center mb-3">
                          <div className="text-primary-600">{step.icon}</div>
                        </div>
                        <h4 className="font-semibold mb-1">{step.title}</h4>
                        <p className="text-sm text-neutral-600 text-center">{step.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {selectedRole === 'mentee' && (
            <section className="py-12 bg-white">
              <div className="container-custom">
                <button 
                  className="text-primary-600 font-medium mb-8 inline-flex items-center"
                  onClick={() => setSelectedRole(null)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to options
                </button>

                <div className="mb-12">
                  <h2 className="text-2xl font-bold mb-6">Featured Mentors</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {mentors.map((mentor) => (
                      <motion.div 
                        key={mentor.id}
                        className="card text-center hover:shadow-lg"
                        whileHover={{ y: -5 }}
                      >
                        <img 
                          src={mentor.image} 
                          alt={mentor.name} 
                          className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-4 border-white shadow"
                        />
                        <h3 className="text-lg font-semibold mb-1">{mentor.name}</h3>
                        <p className="text-neutral-500 text-sm mb-2">{mentor.position}</p>
                        <div className="bg-primary-50 text-primary-600 text-xs px-3 py-1 rounded-full inline-block mb-3">
                          {mentor.expertise}
                        </div>
                        <p className="text-neutral-600 text-sm mb-4">VIT Class of {mentor.batch}</p>
                        <button className="btn btn-primary w-full">Request Mentorship</button>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="bg-neutral-50 rounded-lg p-6 md:p-8 shadow-sm mb-10">
                  <h2 className="text-2xl font-bold mb-4">Apply as a Mentee</h2>
                  <p className="text-neutral-600 mb-6">
                    Connect with experienced VIT alumni who can guide you in your academic and professional journey.
                    Fill out the form below to join our mentorship program as a mentee.
                  </p>

                  <form className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                          Current Status
                        </label>
                        <select className="w-full p-3 border border-neutral-300 rounded-md">
                          <option value="">Select your status</option>
                          <option value="student">Current Student</option>
                          <option value="recent-grad">Recent Graduate (0-2 years)</option>
                          <option value="early-career">Early Career (2-5 years)</option>
                          <option value="mid-career">Mid Career (5+ years)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                          Area of Interest
                        </label>
                        <select className="w-full p-3 border border-neutral-300 rounded-md">
                          <option value="">Select primary interest</option>
                          <option value="career-guidance">Career Guidance</option>
                          <option value="technical-skills">Technical Skills</option>
                          <option value="academic-advice">Academic Advice</option>
                          <option value="entrepreneurship">Entrepreneurship</option>
                          <option value="industry-insights">Industry Insights</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                          Preferred Mentorship Duration
                        </label>
                        <select className="w-full p-3 border border-neutral-300 rounded-md">
                          <option value="">Select duration</option>
                          <option value="3-months">3 months</option>
                          <option value="6-months">6 months</option>
                          <option value="ongoing">Ongoing</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                          Availability
                        </label>
                        <select className="w-full p-3 border border-neutral-300 rounded-md">
                          <option value="">Select availability</option>
                          <option value="weekday-evenings">Weekday Evenings</option>
                          <option value="weekends">Weekends</option>
                          <option value="flexible">Flexible</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">
                        What do you hope to gain from the mentorship? (100-200 words)
                      </label>
                      <textarea 
                        className="w-full p-3 border border-neutral-300 rounded-md h-32"
                        placeholder="Share your goals and expectations from the mentorship program..."
                      ></textarea>
                    </div>

                    <div className="flex items-start">
                      <input 
                        type="checkbox" 
                        id="commitment" 
                        className="mt-1 mr-2"
                      />
                      <label htmlFor="commitment" className="text-sm text-neutral-700">
                        I commit to being responsive, receptive to feedback, and respecting my mentor's time.
                        I will come prepared to mentoring sessions and follow through on agreed actions.
                      </label>
                    </div>

                    <button type="submit" className="btn bg-secondary-500 hover:bg-secondary-600 text-white">
                      Submit Mentee Application
                    </button>
                  </form>
                </div>
              </div>
            </section>
          )}
        </>
      )}

      <section className="py-12 bg-neutral-50">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Success Stories</h2>
            <p className="text-neutral-600 max-w-2xl mx-auto">
              Read how the VIT Alumni Mentorship Program has helped alumni and students achieve their goals
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                quote: "My mentor's guidance helped me navigate the transition from academia to industry. Their insights were invaluable in landing my dream job!",
                author: "Rahul Sharma",
                role: "Software Engineer at Google",
                batch: "Class of 2018"
              },
              {
                quote: "Being a mentor allowed me to give back to the VIT community while sharpening my leadership skills. It's been a rewarding experience.",
                author: "Priya Patel",
                role: "Product Director at Microsoft",
                batch: "Class of 2010"
              },
              {
                quote: "The mentorship program connected me with an alumni entrepreneur who helped me launch my startup. Their experience saved me from many pitfalls.",
                author: "Vikram Singh",
                role: "Founder & CEO, EduTech",
                batch: "Class of 2015"
              }
            ].map((testimonial, index) => (
              <div key={index} className="card">
                <div className="mb-4 text-primary-500">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9.5 8.5H5.5C4.94772 8.5 4.5 8.94772 4.5 9.5V13.5C4.5 14.0523 4.94772 14.5 5.5 14.5H7.5C8.05228 14.5 8.5 14.9477 8.5 15.5V17.5C8.5 18.0523 8.05228 18.5 7.5 18.5H5.5C4.94772 18.5 4.5 18.0523 4.5 17.5V15.5M14.5 8.5H18.5C19.0523 8.5 19.5 8.94772 19.5 9.5V13.5C19.5 14.0523 19.0523 14.5 18.5 14.5H16.5C15.9477 14.5 15.5 14.9477 15.5 15.5V17.5C15.5 18.0523 15.9477 18.5 16.5 18.5H18.5C19.0523 18.5 19.5 18.0523 19.5 17.5V15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <p className="italic text-neutral-700 mb-4">{testimonial.quote}</p>
                <div className="mt-4 pt-4 border-t border-neutral-200">
                  <p className="font-semibold">{testimonial.author}</p>
                  <p className="text-sm text-neutral-600">{testimonial.role}</p>
                  <p className="text-sm text-neutral-500">{testimonial.batch}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default Mentorship;