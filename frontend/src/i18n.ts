import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      nav: { home: 'Home', stations: 'Stations', dashboard: 'Dashboard', bookings: 'Bookings', vehicles: 'My Vehicles', fleet: 'Fleet', loyalty: 'Loyalty', favorites: 'Favorites', wallet: 'Wallet', route: 'Route Planner', profile: 'Profile', login: 'Login', register: 'Register', logout: 'Logout' },
      home: { title: 'Smart EV Charging', subtitle: 'Find, book, and charge your electric vehicle at thousands of stations nationwide.', cta: 'Find Stations', features: 'Features', pricing: 'Pricing', about: 'About' },
      station: { available: 'Available', occupied: 'Occupied', maintenance: 'Maintenance', book: 'Book Now', details: 'View Details', connector: 'Connector', rate: 'Rate', search: 'Search stations...', filters: 'Filters', noResults: 'No stations found.' },
      booking: { title: 'My Bookings', upcoming: 'Upcoming', past: 'Past', cancel: 'Cancel', status: 'Status', amount: 'Amount', noBookings: 'No bookings yet.' },
      common: { loading: 'Loading...', error: 'Something went wrong', retry: 'Retry', save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', add: 'Add', search: 'Search', back: 'Back', next: 'Next', prev: 'Previous', submit: 'Submit' },
      auth: { login: 'Login', register: 'Register', email: 'Email', password: 'Password', name: 'Full Name', forgotPassword: 'Forgot Password?', noAccount: "Don't have an account?", hasAccount: 'Already have an account?' },
    },
  },
  hi: {
    translation: {
      nav: { home: 'होम', stations: 'स्टेशन', dashboard: 'डैशबोर्ड', bookings: 'बुकिंग', vehicles: 'मेरे वाहन', fleet: 'फ्लीट', loyalty: 'लॉयल्टी', favorites: 'पसंदीदा', wallet: 'वॉलेट', route: 'रूट प्लानर', profile: 'प्रोफ़ाइल', login: 'लॉगिन', register: 'रजिस्टर', logout: 'लॉगआउट' },
      home: { title: 'स्मार्ट ईवी चार्जिंग', subtitle: 'देश भर के हजारों स्टेशनों पर अपना इलेक्ट्रिक वाहन खोजें, बुक करें और चार्ज करें।', cta: 'स्टेशन खोजें', features: 'विशेषताएं', pricing: 'मूल्य निर्धारण', about: 'हमारे बारे में' },
      station: { available: 'उपलब्ध', occupied: 'व्यस्त', maintenance: 'रखरखाव', book: 'अभी बुक करें', details: 'विवरण देखें', connector: 'कनेक्टर', rate: 'दर', search: 'स्टेशन खोजें...', filters: 'फ़िल्टर', noResults: 'कोई स्टेशन नहीं मिला।' },
      booking: { title: 'मेरी बुकिंग', upcoming: 'आगामी', past: 'पिछली', cancel: 'रद्द करें', status: 'स्थिति', amount: 'राशि', noBookings: 'अभी तक कोई बुकिंग नहीं।' },
      common: { loading: 'लोड हो रहा है...', error: 'कुछ गलत हो गया', retry: 'पुनः प्रयास करें', save: 'सहेजें', cancel: 'रद्द करें', delete: 'हटाएं', edit: 'संपादित करें', add: 'जोड़ें', search: 'खोजें', back: 'पीछे', next: 'अगला', prev: 'पिछला', submit: 'जमा करें' },
      auth: { login: 'लॉगिन', register: 'रजिस्टर', email: 'ईमेल', password: 'पासवर्ड', name: 'पूरा नाम', forgotPassword: 'पासवर्ड भूल गए?', noAccount: 'खाता नहीं है?', hasAccount: 'पहले से खाता है?' },
    },
  },
  ta: {
    translation: {
      nav: { home: 'முகப்பு', stations: 'நிலையங்கள்', dashboard: 'டாஷ்போர்டு', bookings: 'முன்பதிவுகள்', vehicles: 'என் வாகனங்கள்', fleet: 'வாகனக் குழு', loyalty: 'விசுவாசம்', favorites: 'பிடித்தவை', wallet: 'பணப்பை', route: 'வழித் திட்டமிடல்', profile: 'சுயவிவரம்', login: 'உள்நுழைய', register: 'பதிவு செய்ய', logout: 'வெளியேறு' },
      home: { title: 'ஸ்மார்ட் EV சார்ஜிங்', subtitle: 'நாடு முழுவதும் ஆயிரக்கணக்கான நிலையங்களில் உங்கள் மின்சார வாகனத்தை கண்டுபிடித்து, முன்பதிவு செய்து, சார்ஜ் செய்யுங்கள்.', cta: 'நிலையங்களைக் கண்டறிக', features: 'அம்சங்கள்', pricing: 'விலைநிர்ணயம்', about: 'எங்களைப் பற்றி' },
      station: { available: 'கிடைக்கிறது', occupied: 'பயன்பாட்டில்', maintenance: 'பராமரிப்பு', book: 'இப்போது முன்பதிவு', details: 'விவரங்கள் பார்க்க', connector: 'இணைப்பான்', rate: 'கட்டணம்', search: 'நிலையங்களை தேடுங்கள்...', filters: 'வடிகட்டிகள்', noResults: 'நிலையங்கள் எதுவும் கிடைக்கவில்லை.' },
      booking: { title: 'என் முன்பதிவுகள்', upcoming: 'வரவிருக்கும்', past: 'முந்தைய', cancel: 'ரத்து செய்', status: 'நிலை', amount: 'தொகை', noBookings: 'இன்னும் முன்பதிவுகள் இல்லை.' },
      common: { loading: 'ஏற்றுகிறது...', error: 'ஏதோ தவறு ஏற்பட்டது', retry: 'மீண்டும் முயற்சி', save: 'சேமி', cancel: 'ரத்து', delete: 'நீக்கு', edit: 'திருத்து', add: 'சேர்', search: 'தேடு', back: 'பின்', next: 'அடுத்து', prev: 'முந்தைய', submit: 'சமர்ப்பி' },
      auth: { login: 'உள்நுழைய', register: 'பதிவு', email: 'மின்னஞ்சல்', password: 'கடவுச்சொல்', name: 'முழு பெயர்', forgotPassword: 'கடவுச்சொல் மறந்துவிட்டதா?', noAccount: 'கணக்கு இல்லையா?', hasAccount: 'ஏற்கனவே கணக்கு உள்ளதா?' },
    },
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'i18nextLng',
      caches: ['localStorage'],
    },
  });

export default i18n;
