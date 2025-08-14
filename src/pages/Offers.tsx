import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Tag, Calendar, MapPin, Bookmark, Award } from 'lucide-react';

const Offers: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Sample data for exclusive offers
  const offers = [
    {
      id: 1,
      title: 'LinkedIn Premium - 50% Off',
      category: 'professional',
      company: 'LinkedIn',
      validUntil: 'Dec 31, 2023',
      description: 'Exclusive 50% discount on LinkedIn Premium annual subscription for VIT alumni.',
      code: 'VITALUMNI50',
      image: 'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    },
    {
      id: 2,
      title: '20% Off on Apple Products',
      category: 'tech',
      company: 'Apple',
      validUntil: 'Oct 15, 2023',
      description: 'Special discount on MacBooks, iPads, and iPhones for VIT alumni through the Apple Education Store.',
      code: 'VITAPPLE20',
      image: 'https://images.pexels.com/photos/1294886/pexels-photo-1294886.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    },
    {
      id: 3,
      title: 'Free Executive Health Checkup',
      category: 'health',
      company: 'Apollo Hospitals',
      validUntil: 'Ongoing',
      description: 'Complimentary executive health checkup once a year for all VIT alumni at any Apollo Hospital location.',
      code: 'VITAPOLLO',
      image: 'https://images.pexels.com/photos/127873/pexels-photo-127873.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    },
    {
      id: 4,
      title: '30% Off on Udemy Courses',
      category: 'education',
      company: 'Udemy',
      validUntil: 'Dec 31, 2023',
      description: 'Special discount on all Udemy courses for continuous learning and skill development.',
      code: 'VITUDEMY30',
      image: 'https://images.pexels.com/photos/53957/pexels-photo-53957.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    },
    {
      id: 5,
      title: 'Premium Hotel Discounts',
      category: 'travel',
      company: 'Marriott Hotels',
      validUntil: 'Ongoing',
      description: '25% off on room rates and complimentary breakfast at all Marriott hotels worldwide for VIT alumni.',
      code: 'VITMARRIOTT',
      image: 'https://images.pexels.com/photos/262047/pexels-photo-262047.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    },
    {
      id: 6,
      title: 'Investment Advisory Services',
      category: 'finance',
      company: 'HDFC Securities',
      validUntil: 'Ongoing',
      description: 'Free investment advisory services and reduced brokerage fees exclusively for VIT alumni.',
      code: 'VITHDFC',
      image: 'https://images.pexels.com/photos/534216/pexels-photo-534216.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    },
  ];

  const categories = [
    { id: 'all', name: 'All Offers' },
    { id: 'tech', name: 'Technology' },
    { id: 'professional', name: 'Professional' },
    { id: 'education', name: 'Education' },
    { id: 'health', name: 'Health & Wellness' },
    { id: 'travel', name: 'Travel' },
    { id: 'finance', name: 'Finance' },
  ];

  const filteredOffers = selectedCategory === 'all' 
    ? offers 
    : offers.filter(offer => offer.category === selectedCategory);

  return (
    <>
      <section className="bg-gradient-to-r from-primary-700 to-primary-800 text-white py-16">
        <div className="container-custom">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Exclusive Alumni Offers</h1>
          <p className="text-xl text-white/80">
            Special benefits and discounts available only to VIT alumni and students
          </p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="container-custom">
          <div className="flex overflow-x-auto pb-4 mb-8 -mx-4 px-4 scrollbar-hide">
            <div className="flex space-x-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium ${
                    selectedCategory === category.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                  onClick={() => setSelectedCategory(category.id)}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOffers.map((offer) => (
              <motion.div
                key={offer.id}
                className="card overflow-hidden hover:shadow-lg"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                whileHover={{ y: -5 }}
              >
                <div className="h-48 overflow-hidden">
                  <img 
                    src={offer.image} 
                    alt={offer.title} 
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                  />
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-xl font-semibold">{offer.title}</h3>
                    <button className="text-neutral-400 hover:text-primary-500">
                      <Bookmark size={20} />
                    </button>
                  </div>
                  <div className="mb-4">
                    <p className="text-neutral-600">
                      {offer.description}
                    </p>
                  </div>
                  <div className="space-y-2 text-sm text-neutral-500 mb-4">
                    <div className="flex items-center">
                      <Award size={16} className="mr-2" />
                      <span>{offer.company}</span>
                    </div>
                    <div className="flex items-center">
                      <Calendar size={16} className="mr-2" />
                      <span>Valid until: {offer.validUntil}</span>
                    </div>
                    <div className="flex items-center">
                      <Tag size={16} className="mr-2" />
                      <span className="capitalize">{offer.category}</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-neutral-200 flex flex-col space-y-3">
                    <div>
                      <div className="text-xs text-neutral-500 mb-1">Promo Code:</div>
                      <div className="bg-neutral-100 px-3 py-2 rounded-md font-mono text-sm font-semibold text-primary-800">
                        {offer.code}
                      </div>
                    </div>
                    <button className="btn btn-primary">Redeem offer (Coming Soon)</button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {filteredOffers.length === 0 && (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold mb-2">No offers found</h3>
              <p className="text-neutral-600">
                We couldn't find any offers in this category. Please check back later!
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="py-12 bg-neutral-50">
        <div className="container-custom">
          <div className="bg-white rounded-lg shadow-sm p-6 md:p-8">
            <div className="flex flex-col md:flex-row gap-8 items-center">
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-4">Submit an Offer</h2>
                <p className="text-neutral-600 mb-6">
                  Are you a VIT alumnus with a business that would like to offer exclusive discounts or benefits to the VIT community?
                  Submit your offer for consideration.
                </p>
                <a 
                  href="mailto:offers@vitalumni.com?subject=New%20Offer%20Submission%20-%20VIT%20Alumni&body=Dear%20VIT%20Alumni%20Team%2C%0A%0AI%20would%20like%20to%20submit%20an%20exclusive%20offer%20for%20the%20VIT%20alumni%20community.%0A%0ACompany%20Name%3A%20%0AContact%20Person%3A%20%0AEmail%3A%20%0APhone%3A%20%0A%0AOffer%20Details%3A%0A-%20Offer%20Title%3A%20%0A-%20Description%3A%20%0A-%20Discount%2FBenefit%3A%20%0A-%20Validity%20Period%3A%20%0A-%20Terms%20%26%20Conditions%3A%20%0A%0AThank%20you%20for%20considering%20my%20offer.%0A%0ABest%20regards%2C%0A"
                  className="btn btn-primary inline-block text-center"
                >
                  Submit Your Offer
                </a>
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-4">Partner with Us</h2>
                <p className="text-neutral-600 mb-6">
                  VIT Alumni Association is always open to partnerships that provide value to our community.
                  Reach out to discuss collaboration opportunities.
                </p>
                <button className="btn btn-outline">Contact Us</button>
                <a 
                  href="mailto:offers@vitalumni.com?subject=Partnership%20Inquiry%20-%20VIT%20Alumni&body=Dear%20VIT%20Alumni%20Team%2C%0A%0AI%20am%20interested%20in%20exploring%20partnership%20opportunities%20with%20the%20VIT%20Alumni%20Association.%0A%0ACompany%2FOrganization%20Name%3A%20%0AContact%20Person%3A%20%0AEmail%3A%20%0APhone%3A%20%0A%0APartnership%20Details%3A%0A-%20Type%20of%20Partnership%3A%20%0A-%20Proposed%20Collaboration%3A%20%0A-%20Target%20Audience%3A%20%0A-%20Expected%20Benefits%3A%20%0A-%20Timeline%3A%20%0A%0AAdditional%20Information%3A%0A%0A%0AThank%20you%20for%20your%20time%20and%20consideration.%0A%0ABest%20regards%2C%0A"
                  className="btn btn-outline"
                >
                  Contact Us
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Offers;