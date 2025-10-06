import { MapPin, Wifi, Utensils, Tv, Wind, ParkingCircle } from 'lucide-react';
import PropertyReviews from './PropertyReviews';

interface PropertyPageProps {
  propertyName: string;
}

export default function PropertyPage({ propertyName }: PropertyPageProps) {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative h-64 sm:h-80 md:h-96 bg-gradient-to-br from-green-700 to-green-900">
        <div className="absolute inset-0 bg-black bg-opacity-20"></div>
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
          <div className="text-white">
            <div className="flex items-center gap-2 mb-3 sm:mb-4">
              <MapPin className="w-4 h-4 sm:w-6 sm:h-6" />
              <span className="text-sm sm:text-base md:text-lg">London, United Kingdom</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4">{propertyName}</h1>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl text-green-100 max-w-2xl">
              Experience luxury living in the heart of London. Modern amenities, prime location, and exceptional comfort.
            </p>
          </div>
        </div>
      </div>

      {/* Property Details */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-16">
        <div className="grid md:grid-cols-2 gap-8 sm:gap-10 md:gap-12 mb-12 sm:mb-14 md:mb-16">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6">About This Property</h2>
            <p className="text-gray-700 leading-relaxed mb-6">
              Our beautifully designed apartment offers the perfect blend of comfort and convenience.
              Located in one of London's most vibrant neighborhoods, you'll have easy access to
              public transportation, restaurants, and cultural attractions.
            </p>
            <p className="text-gray-700 leading-relaxed">
              Whether you're visiting for business or leisure, our space provides everything you need
              for a memorable stay. The apartment features modern furnishings, high-speed internet,
              and a fully equipped kitchen.
            </p>
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">Amenities</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {[
                { icon: Wifi, label: 'High-speed WiFi' },
                { icon: Utensils, label: 'Full Kitchen' },
                { icon: Tv, label: 'Smart TV' },
                { icon: Wind, label: 'Air Conditioning' },
                { icon: ParkingCircle, label: 'Free Parking' },
              ].map((amenity, idx) => (
                <div key={idx} className="flex items-center gap-2 sm:gap-3 p-3 bg-gray-50 rounded-lg">
                  <amenity.icon className="w-5 h-5 text-green-800 flex-shrink-0" />
                  <span className="text-sm sm:text-base text-gray-700">{amenity.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Availability */}
        <div className="bg-green-50 rounded-2xl p-6 sm:p-8 mb-12 sm:mb-16 text-center">
          <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">Ready to Book?</h3>
          <p className="text-sm sm:text-base text-gray-700 mb-4 sm:mb-6">
            Experience exceptional hospitality and comfort. Check availability and rates for your dates.
          </p>
          <button className="bg-green-800 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg hover:bg-green-900 transition-colors font-semibold text-sm sm:text-base w-full sm:w-auto">
            Check Availability
          </button>
        </div>
      </div>

      {/* Reviews Section */}
      <PropertyReviews propertyName={propertyName} />

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">© 2024 Flex Living. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
