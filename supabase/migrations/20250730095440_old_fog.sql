/*
  # Create Sample Alumni Profiles for Testing

  1. New Sample Profiles
    - Creates 8 diverse alumni profiles with complete information
    - Includes photos, contact details, work experience, and education
    - All profiles are verified and ready for messaging tests
    
  2. Features
    - Different campuses (Vellore, Chennai, Bhopal, AP)
    - Various graduation years (2010-2020)
    - Global locations (India, USA, UK, Singapore, UAE)
    - Top companies (Google, Microsoft, Amazon, etc.)
    - Professional profile photos from randomuser.me
    
  3. Security
    - All profiles marked as verified (is_verified = true)
    - Proper RLS will apply for messaging between profiles
*/

-- Insert sample alumni profiles for testing messaging functionality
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
-- Profile 1: Priya Sharma - Google Engineer
(
  '11111111-1111-1111-1111-111111111111',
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
  'Bangalore',
  'Passionate software engineer with 8+ years of experience in full-stack development. Love working on scalable systems and mentoring junior developers. Always excited to connect with fellow VITians!',
  'https://linkedin.com/in/priyasharma',
  'https://randomuser.me/api/portraits/women/1.jpg',
  true,
  now(),
  now()
),
-- Profile 2: Rahul Mehta - Microsoft PM
(
  '22222222-2222-2222-2222-222222222222',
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
  'Seattle',
  'Product leader with 12+ years of experience building user-centric products. Previously an engineer, now focused on product strategy and growth. Love connecting with VIT alumni worldwide!',
  'https://linkedin.com/in/rahulmehta',
  'https://randomuser.me/api/portraits/men/2.jpg',
  true,
  now(),
  now()
),
-- Profile 3: Ananya Patel - Amazon Data Scientist
(
  '33333333-3333-3333-3333-333333333333',
  'Ananya Patel',
  'ananya.patel@example.com',
  '9876554321',
  '+91',
  'Vellore',
  2018,
  'B.Tech',
  'Computer Science and Engineering',
  'Amazon',
  'Senior Data Scientist',
  'Hyderabad',
  'Data scientist specializing in machine learning and AI. Love solving complex problems with data-driven solutions. Published researcher with 10+ papers. Always happy to help fellow alumni!',
  'https://linkedin.com/in/ananyapatel',
  'https://randomuser.me/api/portraits/women/3.jpg',
  true,
  now(),
  now()
),
-- Profile 4: Vikram Singh - Siemens Project Manager
(
  '44444444-4444-4444-4444-444444444444',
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
  'Dubai',
  'Experienced project manager in the energy sector with 10+ years of experience. Passionate about sustainable technology and renewable energy solutions. Open to mentoring and networking!',
  'https://linkedin.com/in/vikramsingh',
  'https://randomuser.me/api/portraits/men/4.jpg',
  true,
  now(),
  now()
),
-- Profile 5: Aishwarya Kumar - DBS Bank VP
(
  '55555555-5555-5555-5555-555555555555',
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
  'Finance professional with expertise in investment banking and portfolio management. CFA charterholder with strong analytical skills. Love connecting with VIT alumni in finance!',
  'https://linkedin.com/in/aishwaryakumar',
  'https://randomuser.me/api/portraits/women/5.jpg',
  true,
  now(),
  now()
),
-- Profile 6: Arjun Nair - Apple iOS Developer
(
  '66666666-6666-6666-6666-666666666666',
  'Arjun Nair',
  'arjun.nair@example.com',
  '4155551234',
  '+1',
  'Chennai',
  2017,
  'B.Tech',
  'Information Technology',
  'Apple',
  'Senior iOS Developer',
  'San Francisco',
  'Mobile app developer with expertise in iOS development. Passionate about creating intuitive user experiences and performance optimization. Always excited to discuss tech with fellow VITians!',
  'https://linkedin.com/in/arjunnair',
  'https://randomuser.me/api/portraits/men/6.jpg',
  true,
  now(),
  now()
),
-- Profile 7: Kavya Reddy - Tesla Engineer
(
  '77777777-7777-7777-7777-777777777777',
  'Kavya Reddy',
  'kavya.reddy@example.com',
  '2071234567',
  '+44',
  'Vellore',
  2019,
  'B.Tech',
  'Electrical and Electronics Engineering',
  'Tesla',
  'Battery Systems Engineer',
  'London',
  'Electrical engineer specializing in battery technology and electric vehicle systems. Working on next-generation battery solutions for sustainable transportation. Love to network with VIT alumni!',
  'https://linkedin.com/in/kavyareddy',
  'https://randomuser.me/api/portraits/women/7.jpg',
  true,
  now(),
  now()
),
-- Profile 8: Sanjay Krishnan - Meta Software Engineer
(
  '88888888-8888-8888-8888-888888888888',
  'Sanjay Krishnan',
  'sanjay.krishnan@example.com',
  '9876512345',
  '+91',
  'Bhopal',
  2020,
  'B.Tech',
  'Computer Science and Engineering',
  'Meta',
  'Software Engineer',
  'Mumbai',
  'Recent VIT graduate working on cutting-edge social media technologies at Meta. Passionate about distributed systems and machine learning. Always happy to connect with fellow alumni!',
  'https://linkedin.com/in/sanjaykrishnan',
  'https://randomuser.me/api/portraits/men/8.jpg',
  true,
  now(),
  now()
);