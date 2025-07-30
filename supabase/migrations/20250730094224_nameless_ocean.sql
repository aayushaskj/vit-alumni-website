/*
  # Add Sample Alumni Data

  1. Sample Data
    - Add 5 sample alumni profiles to the `alumni_profiles` table
    - Include diverse backgrounds, locations, and graduation years
    - All profiles are marked as verified for testing purposes

  2. Data Includes
    - Full names and contact information
    - Different VIT campuses (Vellore, Chennai, Bhopal, AP)
    - Various graduation years (2010-2020)
    - Different departments and current positions
    - Global locations (India, USA, UK, Singapore, UAE)
    - Professional profiles with companies like Google, Microsoft, etc.

  3. Security
    - All sample profiles are marked as verified (`is_verified = true`)
    - Realistic email addresses and phone numbers
    - LinkedIn profiles and professional bios included
*/

-- Insert sample alumni data
INSERT INTO alumni_profiles (
  id,
  full_name,
  email,
  phone_number,
  country_code,
  campus,
  batch_year,
  degree,
  department,
  current_company,
  current_position,
  location,
  bio,
  linkedin_url,
  profile_image_url,
  is_verified,
  created_at,
  updated_at
) VALUES 
(
  gen_random_uuid(),
  'Priya Sharma',
  'priya.sharma@example.com',
  '9876543210',
  '+91',
  'Vellore',
  2015,
  'B.Tech',
  'Computer Science and Engineering',
  'Google',
  'Senior Software Engineer',
  'Bangalore, India',
  'Passionate software engineer with 8+ years of experience in full-stack development. Love working on scalable systems and mentoring junior developers. Alumni of VIT Vellore with expertise in cloud technologies and machine learning.',
  'https://linkedin.com/in/priyasharma',
  'https://randomuser.me/api/portraits/women/1.jpg',
  true,
  now(),
  now()
),
(
  gen_random_uuid(),
  'Rahul Mehta',
  'rahul.mehta@example.com',
  '5551234567',
  '+1',
  'Chennai',
  2012,
  'B.Tech',
  'Electronics and Communication Engineering',
  'Microsoft',
  'Principal Product Manager',
  'Seattle, USA',
  'Product leader with 12+ years of experience building user-centric products. Previously an engineer, now focused on product strategy and growth. Passionate about AI/ML products and developer tools. VIT Chennai alumnus.',
  'https://linkedin.com/in/rahulmehta',
  'https://randomuser.me/api/portraits/men/2.jpg',
  true,
  now(),
  now()
),
(
  gen_random_uuid(),
  'Ananya Patel',
  'ananya.patel@example.com',
  '9876554321',
  '+91',
  'Vellore',
  2018,
  'B.Tech',
  'Computer Science and Engineering',
  'Amazon',
  'Data Scientist',
  'Hyderabad, India',
  'Data scientist specializing in machine learning and AI. Love solving complex problems with data-driven solutions. Published researcher with 10+ papers in ML conferences. VIT Vellore graduate passionate about democratizing AI.',
  'https://linkedin.com/in/ananyapatel',
  'https://randomuser.me/api/portraits/women/3.jpg',
  true,
  now(),
  now()
),
(
  gen_random_uuid(),
  'Vikram Singh',
  'vikram.singh@example.com',
  '501234567',
  '+971',
  'Bhopal',
  2014,
  'B.Tech',
  'Mechanical Engineering',
  'Siemens',
  'Senior Project Manager',
  'Dubai, UAE',
  'Experienced project manager in the energy sector with 10+ years of experience. Passionate about sustainable technology and renewable energy solutions. Led multiple multi-million dollar projects across Middle East and Asia.',
  'https://linkedin.com/in/vikramsingh',
  'https://randomuser.me/api/portraits/men/4.jpg',
  true,
  now(),
  now()
),
(
  gen_random_uuid(),
  'Aishwarya Kumar',
  'aishwarya.kumar@example.com',
  '91234567',
  '+65',
  'AP',
  2016,
  'M.Tech',
  'Business Analytics',
  'DBS Bank',
  'Vice President - Investment Banking',
  'Singapore',
  'Finance professional with expertise in investment banking and portfolio management. CFA charterholder with strong analytical skills. Specialized in emerging markets and fintech investments. VIT AP alumna with passion for sustainable finance.',
  'https://linkedin.com/in/aishwaryakumar',
  'https://randomuser.me/api/portraits/women/5.jpg',
  true,
  now(),
  now()
);