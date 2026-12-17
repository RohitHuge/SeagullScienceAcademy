import React, { useState, useEffect, useRef } from 'react';
import { 
  AcademicCapIcon, 
  UserGroupIcon, 
  TrophyIcon, 
  BookOpenIcon, 
  BeakerIcon, 
  ShieldCheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ArrowRightIcon,
  StarIcon,
  PhoneIcon
} from '@heroicons/react/24/outline';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Spinner from '../components/ui/Spinner';
import { useToast } from '../components/ui/Toast';
import homeData from '../data/home.json';
import AnchorNavigation from '../components/AnchorNavigation';
import mentorsData from '../data/mentors.json';
import BlurText from '../components/ui/BlurText';
import TextType from '../components/ui/TextType';
import { sendMessage } from '../data/controllers';
import { STUDENT_ACHIEVEMENTS } from './Achievements';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { COURSES } from './Courses';
import { ApplyModal } from './Courses';
import { motion, AnimatePresence } from "framer-motion";
import HallOfFame2026 from '../components/HallOfFame2026';
import { TOPPERS_2026, cldPortrait } from '../data/toppers2026';


// Add smooth scroll CSS globally
if (typeof window !== 'undefined') {
  document.documentElement.style.scrollBehavior = 'smooth';
}

const Home = () => {
  const { showSuccess, showError } = useToast();
  const [currentMentorSlide, setCurrentMentorSlide] = useState(0);
  const [currentAchievementSlide, setCurrentAchievementSlide] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [mentorImages, setMentorImages] = useState([]);
  const [coursesInView, setCoursesInView] = useState(false);
  const [achievementsInView, setAchievementsInView] = useState(false);
  const [contactInView, setContactInView] = useState(false);
  const [whySeagullInView, setWhySeagullInView] = useState(false);
  const [mentorsInView, setMentorsInView] = useState(false);
  const achievementsRef = useRef();
  const contactRef = useRef();
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  // Contact form state
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    email: '',
    phone: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Course data with icons mapped
  const courses = COURSES.map((course, index) => {
    const icons = [AcademicCapIcon, BeakerIcon, BookOpenIcon, AcademicCapIcon, BookOpenIcon, ShieldCheckIcon];
    return {
      ...course,
      icon: icons[index % icons.length]
    };
  });

  // Mentor data
  // const mentors = [
  //   { name: 'Vikram Ghule', subject: 'Physics', experience: 'BE, ME & PhD Mechanical, 17 years experience' },
  //   { name: 'Prachi Ghule', subject: 'Mathematics', experience: 'BE, ME Instrumentation, 7 years' },
  //   { name: 'Minal Patil', subject: 'Chemistry', experience: 'BSc & MSc Chemistry, 12 years' },
  //   { name: 'Asawari Hire', subject: 'Biology', experience: 'BSc & MSc Biotechnology, 8 years' },
  //   { name: 'Ram Solanke', subject: 'Biology', experience: 'BSc & MSc Microbiology, 6 years' },
  //   { name: 'Kishor Jadhav', subject: 'Mathematics', experience: 'BE & ME Mechanical, 6 years' },
  //   { name: 'Dr. Shradha Dandnaik', subject: 'Bio‑NEET', experience: 'BDS, 4 years' }
  // ];
  const mentors = mentorsData;

  // Achievement data
  const achievements = STUDENT_ACHIEVEMENTS;

  // Why Seagull features
  const features = [
    { icon: UserGroupIcon, text: 'Expert & experienced faculties' },
    { icon: AcademicCapIcon, text: 'Daily 3–6 hour classroom coaching' },
    { icon: BookOpenIcon, text: 'Daily topic tests & doubt sessions' },
    { icon: TrophyIcon, text: 'Unlimited online mock tests' },
    { icon: BeakerIcon, text: 'Printed notes and recorded videos' },
    { icon: ShieldCheckIcon, text: 'Free career counseling & mentoring' }
  ];

  // Auto-advance carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMentorSlide((prev) => (prev + 1) % Math.ceil(mentors.length / 4));
    }, 4000);

    return () => clearInterval(interval);
  }, [mentors.length]);




  // Simulate loading mentor images
  useEffect(() => {
    const loadImages = async () => {
      try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        setMentorImages(mentors.map(() => `https://via.placeholder.com/200x200/be88d3/ffffff?text=Mentor`));
      } catch (error) {
        showError('Failed to load mentor images');
      }
    };
    loadImages();
  }, [showError]);

  // Intersection Observer for courses section
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCoursesInView(true);
        }
      },
      { threshold: 0.1 }
    );

    const coursesSection = document.getElementById('courses');
    if (coursesSection) {
      observer.observe(coursesSection);
    }

    return () => observer.disconnect();
  }, []);

  // Intersection Observer for Why Seagull Academy section
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setWhySeagullInView(true);
        }
      },
      { threshold: 0.1 }
    );

    const whySeagullSection = document.getElementById('why-seagull');
    if (whySeagullSection) {
      observer.observe(whySeagullSection);
    }

    return () => observer.disconnect();
  }, []);

  // Intersection Observer for Mentors section
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMentorsInView(true);
        }
      },
      { threshold: 0.1 }
    );

    const mentorsSection = document.getElementById('mentors');
    if (mentorsSection) {
      observer.observe(mentorsSection);
    }

    return () => observer.disconnect();
  }, []);

  // Intersection Observer for achievements section
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAchievementsInView(true);
        }
      },
      { threshold: 0.1 }
    );

    const achievementsSection = document.getElementById('achievements');
    if (achievementsSection) {
      observer.observe(achievementsSection);
    }

    return () => observer.disconnect();
  }, []);

  // Intersection Observer for contact section
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setContactInView(true);
        }
      },
      { threshold: 0.1 }
    );

    const contactSection = document.getElementById('contact');
    if (contactSection) {
      observer.observe(contactSection);
    }

    return () => observer.disconnect();
  }, []);

  const handleCTAClick = async () => {
    window.location.href = '/courses';
  };

  // Contact form submission handler
  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      let res = await sendMessage(formData.name, formData.subject, formData.phone, formData.email, formData.message);
      // console.log("res", res);

      if(res.success === true){
        showSuccess('Message sent successfully! We\'ll get back to you soon.');
      }else{
        showError('Failed to send message. Please try again.|| If else ladder');
      }
      setFormData({
        name: '',
        subject: '',
        email: '',
        phone: '',
        message: ''
      });
      
    } catch (error) {
      showError('Failed to send message. Please try again.|| catch');
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextMentorSlide = () => {
    setCurrentMentorSlide((prev) => (prev + 1) % mentors.length);
  };

  const prevMentorSlide = () => {
    setCurrentMentorSlide((prev) => (prev - 1 + mentors.length) % mentors.length);
  };

  const handleKeyDown = (e, action) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      action();
    }
  };

  const openModal = (course) => {
    setSelectedCourse(course);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedCourse(null), 300);
  };

  return (
    <>
          <Helmet>
        {/* Primary Meta Tags */}
        <title>Seagull Science Academy | NEET, JEE, CET Coaching in Bhosari, Pune</title>
        <meta
          name="description"
          content="Seagull Science Academy, Bhosari – Expert coaching for NEET, JEE, CET. Experienced mentors, daily tests, printed notes, and career guidance."
        />
        <meta
          name="keywords"
          content="Seagull Science Academy, NEET coaching Pune, JEE coaching Bhosari, CET coaching Maharashtra, NDA classes Pune, best science coaching"
        />
        <meta name="author" content="Seagull Science Academy" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://seagullacadmy.in/" />
        <meta property="og:title" content="Seagull Science Academy | NEET, JEE, CET Coaching" />
        <meta
          property="og:description"
          content="Join Seagull Science Academy in Bhosari, Pune for NEET, JEE, CET, and NDA coaching. Daily tests, expert faculties & personalized mentoring."
        />
        <meta property="og:image" content="https://seagullacadmy.in/logo.png" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://seagullacadmy.in/" />
        <meta name="twitter:title" content="Seagull Science Academy | NEET, JEE, CET Coaching" />
        <meta
          name="twitter:description"
          content="Trusted coaching in Bhosari, Pune for NEET, JEE, CET, and NDA with daily tests and expert mentors."
        />
        <meta name="twitter:image" content="https://seagullacadmy.in/logo.png" />

        {/* Favicon */}
        <link rel="icon" href="/favicon.ico" />

        <script type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: `
            {
              "@context": "https://schema.org",
              "@type": "EducationalOrganization",
              "name": "Seagull Science Academy",
              "url": "https://seagullacadmy.in",
              "logo": "https://seagullacadmy.in/logo.png",
              "image": "https://seagullacadmy.in/logo.png",
              "description": "Seagull Science Academy provides expert coaching for NEET, JEE, MHT-CET, NDA, and 6th-12th Science (PCMB). Located in Bhosari, Maharashtra.",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "2nd floor, Arham Plaza, Near PNG Jewellers, Gavhanewasti",
                "addressLocality": "Bhosari",
                "addressRegion": "Maharashtra",
                "postalCode": "411039",
                "addressCountry": "IN"
              },
              "geo": { 
                "@type": "GeoCoordinates", 
                "latitude": 18.6279, 
                "longitude": 73.8531 
              },
              "contactPoint": [
                { 
                  "@type": "ContactPoint", 
                  "telephone": "+91-9096705353", 
                  "contactType": "customer service", 
                  "areaServed": "IN" 
                },
                { 
                  "@type": "ContactPoint", 
                  "telephone": "+91-9284635306", 
                  "contactType": "admissions", 
                  "areaServed": "IN" 
                }
              ],
              "openingHoursSpecification": [
                { 
                  "@type": "OpeningHoursSpecification", 
                  "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"], 
                  "opens":"08:00", 
                  "closes":"20:00" 
                },
                { 
                  "@type": "OpeningHoursSpecification", 
                  "dayOfWeek":"Sunday", 
                  "opens":"09:00", 
                  "closes":"18:00" 
                }
              ]
            }
            `}}
            ></script>

      </Helmet>
    <div className="min-h-screen bg-white">
      <Header />
      <AnchorNavigation />
      
      {/* Main Content */}
      <main id="main-content">
        {/* Hero Section - Full Height with Background Design */}
        <section id="home" className="relative min-h-[calc(100svh-4rem)] lg:min-h-[100vh] flex items-center justify-center bg-gradient-to-br from-grape via-eminence to-purple-900 text-white overflow-hidden">
          {/* Background Design Elements */}
          {/* Large decorative bubbles */}
          <div className="absolute top-20 left-10 w-32 h-32 bg-white/10 rounded-full blur-xl animate-pulse"></div>
          <div className="absolute top-40 right-20 w-24 h-24 bg-african_violet/20 rounded-full blur-lg animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute bottom-32 left-1/4 w-20 h-20 bg-white/15 rounded-full blur-md animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute bottom-20 right-1/3 w-28 h-28 bg-african_violet/25 rounded-full blur-xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
          
          {/* Gradient overlays for depth - only on left side */}
          <div className="absolute inset-0 bg-gradient-to-r from-grape/80 via-transparent to-transparent"></div>
          
          {/* Content */}
          <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-center pt-12 pb-6 sm:pt-6 lg:py-0 lg:min-h-[80vh] relative">
              {/* Left Side - Content */}
              <div className="space-y-3 sm:space-y-5 lg:space-y-8 order-1 relative z-30 flex flex-col items-center text-center">
                <a
                  href="#hall-of-fame"
                  className="inline-flex items-center gap-2 pl-2 pr-4 py-1.5 rounded-full bg-gold text-eminence text-xs sm:text-sm font-bold shadow-lg hover:bg-amber-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-white transition-colors"
                >
                  <span className="px-2 py-0.5 rounded-full bg-eminence text-white text-[10px] sm:text-xs tracking-wide">NEW</span>
                  <TrophyIcon className="w-4 h-4" aria-hidden="true" />
                  Class of 2026 toppers are here
                </a>
                <div className="hidden sm:flex justify-center items-center w-full">
                <img src="/logo.png" alt="Seagull Science Academy Logo" className="h-16 w-16 sm:h-28 sm:w-28 lg:h-48 lg:w-48 lg:mb-3 drop-shadow-lg mx-auto lg:mx-0" />
                </div>
                <h1 className="font-display font-bold text-3xl sm:text-5xl lg:text-7xl leading-tight animate-fade-in-up">
                <BlurText
                  text="Seagull Science Academy"
                  delay={150}
                  animateBy="words"
                  direction="top"
                  className="text-3xl sm:text-5xl lg:text-7xl leading-tight text-center justify-center"
                />
                </h1>
                <p className="text-sm sm:text-xl lg:text-2xl text-white/90 leading-relaxed text-center animate-fade-in-up min-h-[3.5rem] sm:min-h-0">
                <TextType 
                  text={homeData.hero.subtitle.split('**')}
                  as="span"
                  typingSpeed={75}
                  pauseDuration={1500}
                  showCursor={false}
                  cursorCharacter="•"
                  className="text-sm sm:text-xl lg:text-2xl text-white/90 leading-relaxed text-center"
                  variableSpeed={{min : 60 , max : 120}}
                />
                </p>
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <button
                  onClick={handleCTAClick}
                  disabled={isLoading}
                  className="group bg-white text-grape hover:bg-gray-100 focus:ring-2 focus:ring-african_violet px-6 sm:px-8 py-3 sm:py-4 rounded-lg text-base sm:text-lg font-semibold transition-all duration-200 ease-out transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed animate-fade-in-up shadow-lg hover:shadow-xl w-full sm:w-auto"
                  style={{ animationDelay: '0.4s' }}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <Spinner size="sm" />
                      <span>Loading...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <span>{homeData.hero.ctaText}</span>
                      <ArrowRightIcon className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform duration-200" />
                    </div>
                  )}
                </button>
                <a
                  href="#hall-of-fame"
                  className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 rounded-lg text-base sm:text-lg font-semibold border-2 border-white/70 text-white hover:bg-white/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60 transition-colors w-full sm:w-auto"
                >
                  <TrophyIcon className="w-5 h-5" aria-hidden="true" />
                  2026 Toppers
                </a>
                </div>
              </div>

              {/* Right Side - Modern Carousel with Student Achievements */}
              <div className="order-2 flex justify-center items-center w-full">
                <HeroAchievementsCarousel />
              </div>
            </div>
          </div>
          
          {/* Scroll indicator */}
          <div className="hidden lg:block absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
            <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
              <div className="w-1 h-3 bg-white/70 rounded-full mt-2 animate-pulse"></div>
            </div>
          </div>
        </section>

        {/* Our Courses Section */}
        <section id="courses" className="py-12 sm:py-20 bg-african_violet/10 relative overflow-hidden">
          {/* Background Design Elements */}
          {/* Decorative bubbles */}
          <div className="absolute top-10 left-8 w-24 h-24 bg-african_violet/20 rounded-full blur-lg animate-pulse"></div>
          <div className="absolute top-32 right-12 w-16 h-16 bg-grape/15 rounded-full blur-md animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute bottom-20 left-1/3 w-20 h-20 bg-eminence/20 rounded-full blur-lg animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute bottom-32 right-1/4 w-28 h-28 bg-african_violet/15 rounded-full blur-xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
          <div className="absolute top-1/2 left-4 w-12 h-12 bg-grape/10 rounded-full blur-sm animate-pulse" style={{ animationDelay: '1.5s' }}></div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Enhanced Title */}
            <div className="text-center mb-8 sm:mb-20">
              <h2 className="font-display font-black text-3xl sm:text-5xl lg:text-6xl text-eminence mb-3 sm:mb-6">
                {homeData.sections[0].title}
              </h2>
              <p className="text-base sm:text-xl text-jet/70 max-w-2xl mx-auto leading-relaxed">
                Comprehensive preparation programs designed to help you excel in your academic journey
              </p>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
              {courses.map((course, index) => (
                <div
                  key={course.title}
                  className={`group relative bg-gradient-to-br from-white to-african_violet/5 text-jet rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-700 ease-out p-3 sm:p-6 border border-african_violet/10 hover:border-african_violet/30 cursor-pointer transform hover:-translate-y-3 hover:scale-105 overflow-hidden border-l-4 border-l-grape ${
                    coursesInView 
                      ? 'opacity-100 translate-y-0' 
                      : 'opacity-0 translate-y-8'
                  }`}
                  tabIndex={0}
                  onKeyDown={(e) => handleKeyDown(e, () => window.location.href = '/courses')}
                  onClick={() => openModal(course)}
                  role="button"
                  aria-label={`View ${course.title} course details`}
                  style={{ 
                    transitionDelay: `${index * 0.1}s`,
                    transitionDuration: '800ms'
                  }}
                >
                  {/* Colored border on top */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-grape via-african_violet to-eminence transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-700 ease-out"></div>
                  
                  {/* Background pattern */}
                  <div className="absolute inset-0 bg-gradient-to-br from-african_violet/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-700 ease-out"></div>
                  
                  {/* Icon container with enhanced design */}
                  <div className="relative z-10 text-center space-y-2 sm:space-y-5">
                    <div className="relative mx-auto">
                      {/* Outer glow ring */}
                      <div className="absolute inset-0 w-12 h-12 sm:w-20 sm:h-20 bg-gradient-to-r from-grape to-african_violet rounded-full blur-lg opacity-0 group-hover:opacity-60 transition-all duration-700 ease-out scale-0 group-hover:scale-100"></div>
                      
                      {/* Icon background */}
                      <div className="relative w-12 h-12 sm:w-20 sm:h-20 bg-gradient-to-br from-african_violet/20 to-grape/20 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-all duration-700 ease-out border-2 border-african_violet/30 group-hover:border-african_violet/60 transform rotate-0 group-hover:rotate-3">
                        <course.icon className="w-6 h-6 sm:w-10 sm:h-10 text-african_violet group-hover:text-grape transition-all duration-700 ease-out transform group-hover:scale-110" />
                      </div>
                    </div>
                    
                    {/* Course title with enhanced typography */}
                    <h3 className="font-display font-bold text-sm sm:text-xl leading-snug text-jet group-hover:text-eminence transition-all duration-500 ease-out transform group-hover:translate-y-[-2px]">
                      {course.title}
                    </h3>
                    
                    {/* Description */}
                    <p className="hidden sm:block text-jet/70 text-base leading-relaxed group-hover:text-jet/90 transition-all duration-500 ease-out">
                      {course.description}
                    </p>
                    
                    {/* Interactive CTA button */}
                    <div className="pt-0 sm:pt-3">
                      <span className="inline-flex items-center space-x-1 sm:space-x-2 text-african_violet font-semibold text-sm sm:text-base group-hover:text-grape transition-all duration-500 ease-out transform group-hover:translate-x-1">
                        <span>Apply Now</span>
                        <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-2 transition-all duration-500 ease-out" />
                      </span>
                    </div>
                  </div>
                  
                  {/* Hover effect overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-grape/5 to-eminence/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-700 ease-out"></div>
                  
                  {/* Subtle floating animation */}
                  <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-1000 ease-out transform translate-y-full group-hover:translate-y-0"></div>
                </div>
              ))}
            </div>
            
            {/* Bottom CTA */}
            <div className="text-center mt-8 sm:mt-16">
              <button
                onClick={handleCTAClick}
                className="group bg-gradient-to-r from-grape to-eminence hover:from-eminence hover:to-grape text-white px-8 sm:px-10 py-3 sm:py-4 rounded-xl text-base sm:text-lg font-semibold transition-all duration-300 ease-out transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-african_violet/50"
              >
                <span className="flex items-center space-x-2">
                  <span>Explore All Courses</span>
                  <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Why Seagull Academy Section */}
        <section id="why-seagull" className="py-12 sm:py-20 bg-african_violet/10 relative overflow-hidden">
          {/* Background Design Elements - Same pattern as courses section */}
          <div className="absolute top-10 left-8 w-24 h-24 bg-african_violet/20 rounded-full blur-lg animate-pulse"></div>
          <div className="absolute top-32 right-12 w-16 h-16 bg-grape/15 rounded-full blur-md animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute bottom-20 left-1/3 w-20 h-20 bg-eminence/20 rounded-full blur-lg animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute bottom-32 right-1/4 w-28 h-28 bg-african_violet/15 rounded-full blur-xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
          <div className="absolute top-1/2 left-4 w-12 h-12 bg-grape/10 rounded-full blur-sm animate-pulse" style={{ animationDelay: '1.5s' }}></div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Enhanced Title */}
            <div className="text-center mb-8 sm:mb-20">
              <h2 className="font-display font-black text-3xl sm:text-5xl lg:text-6xl text-eminence mb-3 sm:mb-6">
                {homeData.sections[1].title}
              </h2>
              <p className="text-base sm:text-xl text-jet/70 max-w-2xl mx-auto leading-relaxed">
                Discover what makes us the preferred choice for academic excellence
              </p>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-8">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className={`group relative bg-gradient-to-br from-white/90 to-african_violet/5 text-jet rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-700 ease-out p-3 sm:p-8 border border-african_violet/20 hover:border-african_violet/40 cursor-pointer transform hover:-translate-y-2 hover:scale-105 overflow-hidden border-l-4 border-l-grape ${
                    whySeagullInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                  }`}
                  style={{ 
                    transitionDelay: `${index * 0.1}s`,
                    transitionDuration: '800ms'
                  }}
                >
                  {/* Animated border on top */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-grape via-african_violet to-eminence transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-700 ease-out"></div>
                  
                  {/* Background pattern */}
                  <div className="absolute inset-0 bg-gradient-to-br from-african_violet/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-700 ease-out"></div>
                  
                  {/* Icon container with enhanced design */}
                  <div className="relative z-10 text-center space-y-2 sm:space-y-6">
                    <div className="relative mx-auto">
                      {/* Outer glow ring */}
                      <div className="absolute inset-0 w-12 h-12 sm:w-20 sm:h-20 bg-gradient-to-r from-grape to-african_violet rounded-full blur-lg opacity-0 group-hover:opacity-60 transition-all duration-700 ease-out scale-0 group-hover:scale-100"></div>
                      
                      {/* Icon background */}
                      <div className="relative w-12 h-12 sm:w-20 sm:h-20 bg-gradient-to-br from-african_violet/20 to-grape/20 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-all duration-700 ease-out border-2 border-african_violet/30 group-hover:border-african_violet/60 transform rotate-0 group-hover:rotate-3">
                        <feature.icon className="w-6 h-6 sm:w-10 sm:h-10 text-african_violet group-hover:text-grape transition-all duration-700 ease-out transform group-hover:scale-110" />
                      </div>
                    </div>
                    
                    {/* Feature text with enhanced typography */}
                    <h3 className="font-display font-semibold text-sm sm:text-lg leading-snug text-jet group-hover:text-eminence transition-all duration-500 ease-out transform group-hover:translate-y-[-2px]">
                      {feature.text}
                    </h3>
                  </div>
                  
                  {/* Hover effect overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-grape/5 to-eminence/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-700 ease-out"></div>
                  
                  {/* Subtle floating animation */}
                  <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-1000 ease-out transform translate-y-full group-hover:translate-y-0"></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Mentors Section */}
        <section id="mentors" className="py-12 sm:py-20 bg-african_violet/10 relative overflow-hidden">
          {/* Background Design Elements - Same pattern as courses section */}
          <div className="absolute top-10 left-8 w-24 h-24 bg-african_violet/20 rounded-full blur-lg animate-pulse"></div>
          <div className="absolute top-32 right-12 w-16 h-16 bg-grape/15 rounded-full blur-md animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute bottom-20 left-1/3 w-20 h-20 bg-eminence/20 rounded-full blur-lg animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute bottom-32 right-1/4 w-28 h-28 bg-african_violet/15 rounded-full blur-xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
          <div className="absolute top-1/2 left-4 w-12 h-12 bg-grape/10 rounded-full blur-sm animate-pulse" style={{ animationDelay: '1.5s' }}></div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Enhanced Title */}
            <div className="text-center mb-8 sm:mb-20">
              <h2 className="font-display font-black text-3xl sm:text-5xl lg:text-6xl text-eminence mb-3 sm:mb-6">
                {homeData.sections[2].title}
              </h2>
              <p className="text-base sm:text-xl text-jet/70 max-w-2xl mx-auto leading-relaxed">
                Learn from experienced educators who are passionate about your success
              </p>
            </div>
            
            {/* Mobile: swipe row */}
            <div className="md:hidden -mx-4 px-4 flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-pl-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Mentors, swipe to browse">
              {mentors.map((m) => (
                <div key={m.name} className="snap-start flex-none w-[42%] min-w-[150px] bg-white rounded-2xl shadow-md border border-african_violet/20 p-3 flex flex-col items-center text-center">
                  <img src={m.photo} alt={m.name} loading="lazy" className="w-24 h-24 rounded-xl object-cover border-2 border-african_violet/30 bg-african_violet/10" />
                  <h3 className="mt-2 font-display font-bold text-sm text-jet leading-tight">{m.name}</h3>
                  <p className="text-african_violet font-semibold text-xs mt-0.5">{m.subject}</p>
                  <p className="text-jet/60 text-xs mt-0.5">{m.experience}</p>
                </div>
              ))}
            </div>
            <p className="md:hidden text-center text-xs text-jet/50 mt-1">Swipe to meet all mentors →</p>

            {/* Carousel Container */}
            <div className="relative my-8 hidden md:block">
              {/* Navigation arrows */}
              <button
                onClick={prevMentorSlide}
                className="absolute left-1 lg:-left-20 top-1/3 -translate-y-1/2 bg-white text-jet border border-gray-200 p-3 rounded-full shadow-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-african_violet transition-all duration-200 z-20"
                aria-label="Previous mentors"
              >
                <ChevronLeftIcon className="w-6 h-6" />
              </button>
              
              <button
                onClick={nextMentorSlide}
                className="absolute right-1 lg:-right-20 top-1/3 -translate-y-1/2 bg-white text-jet border border-gray-200 p-3 rounded-full shadow-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-african_violet transition-all duration-200 z-20"
                aria-label="Next mentors"
              >
                <ChevronRightIcon className="w-6 h-6" />
              </button>
              
              {/* Carousel content */}
              <div className="overflow-hidden py-8">
                <div 
                  className="flex transition-transform duration-500 ease-out"
                  style={{ transform: `translateX(-${currentMentorSlide * 100}%)` }}
                >
                  {mentors.map((mentor, index) => (
                    <div key={mentor.name} className="w-full flex-shrink-0 px-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                        {mentors.slice(index, index + 4).map((mentorItem, cardIndex) => (
                          <div
                            key={mentorItem.name}
                            className={`group relative bg-gradient-to-br from-white/95 to-african_violet/5 text-jet rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-700 ease-out p-6 border border-african_violet/20 hover:border-african_violet/40 cursor-pointer transform hover:-translate-y-3 hover:scale-105 overflow-hidden ${
                              mentorsInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                            }`}
                            style={{ 
                              transitionDelay: `${cardIndex * 0.1}s`,
                              transitionDuration: '800ms'
                            }}
                          >
                            {/* Animated left border */}
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-grape via-african_violet to-eminence transform origin-top scale-y-0 group-hover:scale-y-100 transition-transform duration-700 ease-out"></div>
                            
                            {/* Background pattern */}
                            <div className="absolute inset-0 bg-gradient-to-br from-african_violet/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-700 ease-out"></div>
                            
                            {/* Content */}
                            <div className="relative z-10 flex flex-col items-center text-center space-y-4">
                              {/* Profile image container */}
                              <div className="relative">
                                {/* Outer glow ring */}
                                <div className="absolute inset-0 w-28 h-28 bg-gradient-to-r from-grape to-african_violet rounded-2xl blur-lg opacity-0 group-hover:opacity-60 transition-all duration-700 ease-out scale-0 group-hover:scale-100"></div>
                                
                                {/* Profile image */}
                                <div className="relative w-32 h-32 rounded-2xl overflow-hidden border-4 border-african_violet/30 group-hover:border-african_violet/60 transition-all duration-700 ease-out transform group-hover:scale-110">
                                  <div className="w-full h-full bg-gradient-to-br from-african_violet/20 to-grape/20 flex items-center justify-center">
                                    {/* <UserGroupIcon className="w-10 h-10 text-african_violet group-hover:text-grape transition-all duration-700 ease-out" /> */}
                                    <img src={mentorItem.photo} alt={mentorItem.name} className="w-full h-full object-cover rounded-2xl" />
                                  </div>
                                </div>
                              </div>
                              
                              {/* Mentor details */}
                              <div className="space-y-2">
                                <h3 className="font-display font-bold text-lg text-jet group-hover:text-eminence transition-all duration-500 ease-out transform group-hover:translate-y-[-2px]">
                                  {mentorItem.name}
                                </h3>
                                <p className="text-eminence font-semibold text-sm group-hover:text-grape transition-colors duration-500">
                                  {mentorItem.qualification}
                                </p>
                                <p className="text-african_violet font-semibold text-base group-hover:text-grape transition-colors duration-500">
                                  {mentorItem.subject}
                                </p>
                                <p className="text-jet/70 text-sm font-medium leading-tight">
                                  {mentorItem.experience}
                                </p>
                              </div>
                              
                              {/* Hover indicator */}
                              <div className="opacity-0 group-hover:opacity-100 transition-all duration-500 ease-out transform translate-y-2 group-hover:translate-y-0">
                                <span className="inline-flex items-center space-x-2 text-african_violet font-medium text-xs group-hover:text-grape transition-colors duration-500">
                                  <span onClick={() => window.location.href = '/mentors'}>View Profile</span>
                                  <ArrowRightIcon className="w-3 h-3 group-hover:translate-x-1 transition-transform duration-300" />
                                </span>
                              </div>
                            </div>
                            
                            {/* Hover effect overlay */}
                            <div className="absolute inset-0 bg-gradient-to-br from-grape/5 to-eminence/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-700 ease-out"></div>
                            
                            {/* Subtle floating animation */}
                            <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-1000 ease-out transform translate-y-full group-hover:translate-y-0"></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Dots indicator */}
              <div className="flex justify-center space-x-2 mt-8">
                {Array.from({ length: Math.ceil(mentors.length / 4) }, (_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentMentorSlide(index)}
                    className={`relative w-3 h-3 rounded-full transition-all duration-200 before:content-[''] before:absolute before:-inset-y-4 before:-inset-x-1 ${
                      index === currentMentorSlide ? 'bg-african_violet' : 'bg-gray-300'
                    }`}
                    aria-label={`Go to mentor group ${index + 1}`}
                  />
                ))}
              </div>
              
              {/* Carousel info */}
              <div className="text-center mt-4 text-sm text-jet/60">
                {currentMentorSlide + 1} of {Math.ceil(mentors.length / 4)} groups
              </div>
            </div>
          </div>
        </section>

        {/* Class of 2026 Hall of Fame */}
        <HallOfFame2026 />

        {/* Achievements & Toppers Section */}
        <section id="achievements" className="py-12 sm:py-20 bg-african_violet/10 relative overflow-hidden">
          {/* Background Design Elements - Same pattern as other sections */}
          <div className="absolute top-10 left-8 w-24 h-24 bg-african_violet/20 rounded-full blur-lg animate-pulse"></div>
          <div className="absolute top-32 right-12 w-16 h-16 bg-grape/15 rounded-full blur-md animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute bottom-20 left-1/3 w-20 h-20 bg-eminence/20 rounded-full blur-lg animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute bottom-32 right-1/4 w-28 h-28 bg-african_violet/15 rounded-full blur-xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
          <div className="absolute top-1/2 left-4 w-12 h-12 bg-grape/10 rounded-full blur-sm animate-pulse" style={{ animationDelay: '1.5s' }}></div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Enhanced Title */}
            <div className="text-center mb-8 sm:mb-20">
              <h2 className="font-display font-black text-3xl sm:text-5xl lg:text-6xl text-eminence mb-3 sm:mb-6">
                Toppers of 2025
              </h2>
              <p className="text-base sm:text-xl text-jet/70 max-w-2xl mx-auto leading-relaxed">
                Celebrating the success of our outstanding students
              </p>
            </div>
            
            {/* Mobile: swipe row */}
            <div className="md:hidden -mx-4 px-4 flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-pl-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="2025 toppers, swipe to browse">
              {achievements.map((a) => (
                <div key={a.id} className="snap-start flex-none w-[42%] min-w-[150px] bg-white rounded-2xl shadow-md border-b-4 border-gold p-3 flex flex-col items-center text-center">
                  <img src={a.image} alt={a.name} loading="lazy" className="w-20 h-20 rounded-full object-cover border-4 border-grape/70 bg-african_violet/10" />
                  <h3 className="mt-2 font-display font-bold text-sm text-grape leading-tight">{a.name}</h3>
                  <p className="text-jet/60 text-xs mt-0.5 leading-tight">{a.exam}</p>
                  <span className="mt-1.5 px-3 py-0.5 rounded-full bg-gold text-grape text-sm font-bold">{a.score}</span>
                </div>
              ))}
            </div>
            <p className="md:hidden text-center text-xs text-jet/50 mt-1">Swipe to see more toppers →</p>

            {/* Achievements Carousel */}
            <div className="relative hidden md:block">
              {/* Navigation arrows */}
              <button
                onClick={() => setCurrentAchievementSlide((prev) => (prev - 1 + Math.ceil(achievements.length / 4)) % Math.ceil(achievements.length / 4))}
                className="absolute left-1 lg:-left-20 top-1/3 -translate-y-1/2 bg-white text-jet border border-gray-200 p-3 rounded-full shadow-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-african_violet transition-all duration-200 z-20"
                aria-label="Previous achievements"
              >
                <ChevronLeftIcon className="w-6 h-6" />
              </button>
              
              <button
                onClick={() => setCurrentAchievementSlide((prev) => (prev + 1) % Math.ceil(achievements.length / 4))}
                className="absolute right-1 lg:-right-20 top-1/3 -translate-y-1/2 bg-white text-jet border border-gray-200 p-3 rounded-full shadow-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-african_violet transition-all duration-200 z-20"
                aria-label="Next achievements"
              >
                <ChevronRightIcon className="w-6 h-6" />
              </button>
              
              {/* Carousel content */}
              <div className="overflow-hidden py-8">
                <div 
                  className="flex transition-transform duration-500 ease-out"
                  style={{ transform: `translateX(-${currentAchievementSlide * 100}%)` }}
                >
                  {Array.from({ length: Math.ceil(achievements.length / 4) }, (_, slideIndex) => (
                    <div key={slideIndex} className="w-full flex-shrink-0 px-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                        {achievements.slice(slideIndex * 4, (slideIndex + 1) * 4).map((achievement, cardIndex) => (
                          <div
                            key={achievement.id}
                            className={`group relative bg-gradient-to-br from-white/95 to-african_violet/5 text-jet rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-700 ease-out p-6 border border-african_violet/20 hover:border-african_violet/40 cursor-pointer transform hover:-translate-y-3 hover:scale-105 overflow-hidden ${
                              achievementsInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                            }`}
                            style={{ 
                              transitionDelay: `${cardIndex * 0.1}s`,
                              transitionDuration: '800ms'
                            }}
                          >
                            {/* Animated left border */}
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-grape via-african_violet to-eminence transform origin-top scale-y-0 group-hover:scale-y-100 transition-transform duration-700 ease-out"></div>
                            
                            {/* Background pattern */}
                            <div className="absolute inset-0 bg-gradient-to-br from-african_violet/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-700 ease-out"></div>
                            
                            {/* Content */}
                            <div className="relative z-10 flex flex-col items-center text-center space-y-4">
                              {/* Student image container */}
                              <div className="relative">
                                {/* Outer glow ring */}
                                <div className="absolute inset-0 w-32 h-32 bg-gradient-to-r from-grape to-african_violet rounded-2xl blur-lg opacity-0 group-hover:opacity-60 transition-all duration-700 ease-out scale-0 group-hover:scale-100"></div>
                                
                                {/* Student image */}
                                <div className="relative w-32 h-32 rounded-2xl overflow-hidden border-4 border-african_violet/30 group-hover:border-african_violet/60 transition-all duration-700 ease-out transform group-hover:scale-110">
                                  <img 
                                    src={achievement.image} 
                                    alt={achievement.name} 
                                    className="w-full h-full object-cover rounded-2xl" 
                                  />
                                </div>
                              </div>
                              
                              {/* Achievement details */}
                              <div className="space-y-2">
                                <div className="text-3xl font-bold text-eminence group-hover:text-grape transition-all duration-500 ease-out transform group-hover:translate-y-[-2px]">
                                  {achievement.score}
                                </div>
                                <h3 className="font-display font-bold text-lg text-jet group-hover:text-eminence transition-all duration-500 ease-out transform group-hover:translate-y-[-2px]">
                                  {achievement.name}
                                </h3>
                                <p className="text-african_violet font-semibold text-sm group-hover:text-grape transition-colors duration-500">
                                  {achievement.exam}
                                </p>
                              </div>
                              
                              {/* Hover indicator */}
                              <div className="opacity-0 group-hover:opacity-100 transition-all duration-500 ease-out transform translate-y-2 group-hover:translate-y-0">
                                <span className="inline-flex items-center space-x-2 text-african_violet font-medium text-xs group-hover:text-grape transition-colors duration-500">
                                  <span>View Achievement</span>
                                  <ArrowRightIcon className="w-3 h-3 group-hover:translate-x-1 transition-transform duration-300" />
                                </span>
                              </div>
                            </div>
                            
                            {/* Hover effect overlay */}
                            <div className="absolute inset-0 bg-gradient-to-br from-grape/5 to-eminence/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-700 ease-out"></div>
                            
                            {/* Subtle floating animation */}
                            <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-1000 ease-out transform translate-y-full group-hover:translate-y-0"></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Dots indicator */}
              <div className="flex justify-center space-x-2 mt-8">
                {Array.from({ length: Math.ceil(achievements.length / 4) }, (_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentAchievementSlide(index)}
                    className={`relative w-3 h-3 rounded-full transition-all duration-200 before:content-[''] before:absolute before:-inset-y-4 before:-inset-x-1 ${
                      index === currentAchievementSlide ? 'bg-african_violet' : 'bg-gray-300'
                    }`}
                    aria-label={`Go to achievement group ${index + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="py-12 sm:py-20 bg-african_violet/10 relative overflow-hidden">
          {/* Background Design Elements - Same pattern as other sections */}
          <div className="absolute top-10 left-8 w-24 h-24 bg-african_violet/20 rounded-full blur-lg animate-pulse"></div>
          <div className="absolute top-32 right-12 w-16 h-16 bg-grape/15 rounded-full blur-md animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute bottom-20 left-1/3 w-20 h-20 bg-eminence/20 rounded-full blur-lg animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute bottom-32 right-1/4 w-28 h-28 bg-african_violet/15 rounded-full blur-xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
          <div className="absolute top-1/2 left-4 w-12 h-12 bg-grape/10 rounded-full blur-sm animate-pulse" style={{ animationDelay: '1.5s' }}></div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Enhanced Title */}
            <div className="text-center mb-8 sm:mb-20">
              <h2 className="font-display font-black text-3xl sm:text-5xl lg:text-6xl text-eminence mb-3 sm:mb-6">
                Contact Us
              </h2>
              <p className="text-base sm:text-xl text-jet/70 max-w-2xl mx-auto leading-relaxed">
                Get in touch with us for admissions and inquiries
              </p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Contact Info and Quote Container */}
              <div className={`flex flex-col space-y-6 transition-all duration-700 ${
                contactInView ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'
              }`}>
                {/* Contact Info Card */}
                <div className="bg-white rounded-xl shadow-lg p-5 sm:p-8 border-l-4 border-gold">
                  <h3 className="text-2xl font-bold text-grape mb-4">Get in Touch</h3>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-african_violet/20 rounded-full flex items-center justify-center">
                        <svg width="20" height="20" fill="currentColor" className="text-grape">
                          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-grape">Address</p>
                        <p className="text-jet/70">{homeData.footer.address}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-african_violet/20 rounded-full flex items-center justify-center">
                        <svg width="20" height="20" fill="currentColor" className="text-grape">
                          <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-grape">Phone</p>
                        <div className="space-y-1">
                          {homeData.footer.phones.map(phone => (
                            <p key={phone}><a href={`tel:${phone.replace(/\s/g, '')}`} className="inline-block py-1 text-jet/70 hover:text-grape">{phone}</a></p>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-african_violet/20 rounded-full flex items-center justify-center">
                        <svg width="20" height="20" fill="currentColor" className="text-grape">
                          <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-grape">Website</p>
                        <a href={homeData.footer.website} target="_blank" rel="noopener noreferrer" className="text-african_violet hover:text-grape transition-colors">
                          {homeData.footer.website}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Quote Card */}
                <div className="bg-gradient-to-br from-grape to-eminence rounded-xl shadow-lg p-5 sm:p-8 text-white relative overflow-hidden flex-1">
                  {/* Background Pattern */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-gold/20 rounded-full translate-y-12 -translate-x-12"></div>
                  
                  <div className="relative z-10 flex flex-col h-full">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="text-4xl">💬</div>
                      <div>
                        <h4 className="text-xl font-bold mb-2">Why Choose Seagull Science Academy?</h4>
                        <p className="text-white/90 leading-relaxed">
                          "Education is not preparation for life; education is life itself. At Seagull Science Academy, 
                          we believe in nurturing not just academic excellence, but also character, creativity, and 
                          the courage to dream big."
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/20">
                      <div>
                        <p className="font-semibold text-gold">Our Promise</p>
                        <p className="text-sm text-white/90">Excellence • Dedication • Success</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-white/90">Join us in your</p>
                        <p className="font-bold text-gold">Journey to Success</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Contact Form */}
              <div className={`transition-all duration-700 ${
                contactInView ? 'translate-x-0 opacity-100' : 'translate-x-10 opacity-0'
              }`}>
                <div className="bg-white rounded-xl shadow-lg p-5 sm:p-8 border-r-4 border-gold h-full">
                  <h3 className="text-2xl font-bold text-grape mb-6">Send us a Message</h3>
                  <form className="space-y-4" onSubmit={handleContactSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input 
                        type="text" 
                        placeholder="Full Name" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-african_violet focus:border-transparent"
                        required
                      />
                      <select
                        value={formData.subject}
                        onChange={(e) => setFormData({...formData, subject: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-african_violet focus:border-transparent"
                        required
                      >
                        <option value="">Select a subject</option>
                        <option value="Admission Inquiry">Admission Inquiry</option>
                        <option value="Course Information">Course Information</option>
                        <option value="Fee Structure">Fee Structure</option>
                        <option value="Batch Details">Batch Details</option>
                        <option value="General Query">General Query</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <input 
                      type="email" 
                      placeholder="Email Address" 
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-african_violet focus:border-transparent"
                      required
                    />
                    <input 
                      type="tel" 
                      placeholder="Phone Number" 
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-african_violet focus:border-transparent"
                      required
                    />
                    <textarea 
                      placeholder="Your Message" 
                      rows="4"
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-african_violet focus:border-transparent resize-none"
                      required
                    ></textarea>
                    <button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="w-full bg-grape text-white font-bold py-3 px-6 rounded-lg hover:bg-eminence transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      {isSubmitting ? (
                        <div className="flex items-center justify-center gap-2">
                          <Spinner size="sm" />
                          <span>Sending...</span>
                        </div>
                      ) : (
                        'Send Message'
                      )}
                    </button>
                  </form>
                  
                  {/* Helpful Message */}
                  <div className="mt-6 p-4 bg-african_violet/10 rounded-lg border-l-4 border-african_violet">
                    <div className="flex items-start gap-3">
                      <div className="text-african_violet text-xl">💡</div>
                      <div>
                        <h4 className="font-semibold text-grape text-sm mb-1">What happens next?</h4>
                        <p className="text-jet/70 text-sm leading-relaxed">
                          Our team will review your message and get back to you within 24 hours. 
                          We're here to help with all your academic queries and enrollment questions.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Admissions CTA Band */}
        <section className="py-16 bg-eminence text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-display font-bold text-3xl lg:text-4xl mb-8">
              {homeData.sections[4].title}
            </h2>
            <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6">
              <p className="text-xl text-white/90">Ready to start your journey?</p>
              <div className="flex flex-wrap justify-center gap-3">
                {homeData.sections[4].phones.map((phone, index) => (
                  <a
                    key={phone}
                    href={`tel:${phone}`}
                    className="flex items-center space-x-2 bg-white text-eminence hover:bg-gray-100 px-4 sm:px-6 py-3 rounded-lg font-medium text-sm sm:text-base transition-all duration-200 ease-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-african_violet"
                    aria-label={`Call ${phone}`}
                  >
                    <PhoneIcon className="w-5 h-5" />
                    <span>{phone}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      
      {/* Apply Modal */}
      <ApplyModal
        course={selectedCourse}
        isOpen={isModalOpen}
        onClose={closeModal}
      />
    </div>
    </>
  );
};

// --- Achievements Carousel for Hero ---
function HeroAchievementsCarousel() {
  // 2026 toppers with portraits first, then the 2025 batch
  const students = [
    ...TOPPERS_2026.filter((t) => t.portrait).map((t) => ({
      id: `2026-${t.id}`,
      tag: 'Class of 2026',
      name: t.name,
      exam: `${t.course} · ${t.college}`,
      score: t.score,
      image: cldPortrait(t.portrait, 700),
    })),
    ...STUDENT_ACHIEVEMENTS,
  ];
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const intv = setInterval(() => {
      setIndex((idx) => (idx + 1) % students.length);
    }, 3500);
    return () => clearInterval(intv);
  }, [students.length]);
  const student = students[index];
  return (
    <div className="flex flex-col justify-center items-center w-full lg:py-10">
      <AnimatePresence mode="wait">
        <motion.div
          key={student.id || index}
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="relative bg-white shadow-2xl rounded-2xl lg:rounded-3xl w-full max-w-[400px] lg:max-w-[530px] lg:min-w-[430px] lg:h-[600px] flex flex-row lg:flex-col items-center border-b-4 lg:border-b-8 border-gold overflow-hidden"
        >
          <span className="absolute top-2 right-2 lg:top-4 lg:right-4 z-10 bg-gold text-eminence font-bold text-[10px] lg:text-xs px-2 py-1 rounded-xl shadow-md border-2 border-white">
            {student.tag || 'Top Score'}
          </span>
          {/* Photo */}
          <div className="flex-none p-3 lg:flex-1 lg:min-h-0 lg:flex lg:flex-col lg:justify-center lg:items-center lg:py-8" style={{ flexBasis: undefined }}>
            <div className="w-24 h-24 sm:w-28 sm:h-28 lg:w-[19.2rem] lg:h-[19.2rem] overflow-hidden border-2 lg:border-4 border-eminence bg-gradient-to-br from-gold to-amber-300 flex items-center justify-center rounded-xl lg:rounded-2xl">
              <img src={student.image} alt={student.name} className="object-cover w-full h-full" />
            </div>
          </div>
          {/* Details */}
          <div className="flex-1 min-w-0 pr-3 pt-6 pb-3 text-left lg:flex-none lg:flex lg:flex-col lg:justify-center lg:items-center lg:gap-2 lg:px-8 lg:pt-0 lg:pb-6 lg:text-center lg:h-[35%]">
            <div className="font-bold text-lg lg:text-2xl text-grape leading-tight truncate lg:whitespace-normal">{student.name}</div>
            <div className="text-xs lg:text-base text-eminence font-semibold leading-snug">{student.exam}</div>
            <div className="mt-1.5 lg:mt-1 lg:my-1">
              <span className="inline-block text-xl lg:text-4xl font-extrabold bg-gradient-to-r from-gold to-amber-300 text-eminence px-5 py-1 lg:px-10 lg:py-5 rounded-full shadow-lg border-2 lg:border-4 border-gold lg:-rotate-2 uppercase tracking-tight lg:outline-white lg:outline lg:outline-2 lg:drop-shadow-lg">
                {student.score}
              </span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="flex gap-1.5 mt-3 lg:hidden" aria-hidden="true">
        {students.map((st, i) => (
          <span key={st.id || i} className={`h-1.5 rounded-full transition-all ${i === index ? 'w-5 bg-gold' : 'w-1.5 bg-white/40'}`} />
        ))}
      </div>
    </div>
  );
}

export default Home;
