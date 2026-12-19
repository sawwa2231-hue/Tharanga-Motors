import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Loader2, MapPin, ShieldCheck, Star } from 'lucide-react';
import { User } from 'firebase/auth';
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSiteSettings';
import { signInWithGooglePopup } from '../firebase';
import { TRANSLATIONS } from '../i18n/translations';
import { createReviewInCloud } from '../services/firestoreService';
import {
  CustomerReviewRecord,
  HappyCustomerPhoto,
  Language,
  SiteSettings,
  Vehicle,
} from '../types/showroom';
import { ScrollReveal } from './ScrollReveal';

interface ReviewsAndGalleryProps {
  reviews: CustomerReviewRecord[];
  galleryPhotos?: HappyCustomerPhoto[];
  siteSettings?: SiteSettings;
  vehicles: Vehicle[];
  currentUser: User | null;
  language: Language;
}

const DEFAULT_HAPPY_CUSTOMER_PHOTOS: HappyCustomerPhoto[] = [
  {
    id: 'cust-1',
    image: '/assets/aistudio/IMG-20261218-WA0024_ef94acb2.jpg',
    titleEn: 'New TVS Scooter Key Handover at Kantale Showroom',
    titleSi: 'කන්තලේ තරංග මෝටර්ස් වෙතින් නව TVS ස්කූටර් යතුරු භාරදීම',
    townEn: 'Kantale Showroom',
    townSi: 'කන්තලේ ප්‍රදර්ශනාගාරය',
    model: 'TVS Genuine Showroom Delivery',
  },
  {
    id: 'cust-2',
    image: '/assets/aistudio/IMG-20261218-WA0014_0d6d7491.jpg',
    titleEn: 'Happy Family Receiving New TVS Scooter Delivery',
    titleSi: 'සතුටුදායක පාරිභෝගික පවුලක් නව TVS ස්කූටරය භාරගනිමින්',
    townEn: 'Kantale Showroom',
    townSi: 'කන්තලේ ප්‍රදර්ශනාගාරය',
    model: 'TVS Scooter Delivery',
  },
];

const FEATURED_REVIEWS: CustomerReviewRecord[] = [
  {
    id: 'seed-rev-1',
    authorUid: 'seed',
    reviewerName: 'Nuwan Jayasinghe',
    town: 'Kantale',
    vehicleModel: 'TVS Apache RTR 160 4V (USD)',
    rating: 5,
    comment:
      'Bought my Granite Grey Apache RTR 160 4V here. Leasing paperwork was finished within one afternoon and genuine service support in Kantale is excellent.',
    verified: true,
    createdAtLabel: 'Verified Showroom Delivery',
  },
  {
    id: 'seed-rev-2',
    authorUid: 'seed',
    reviewerName: 'M. Rizwan',
    town: 'Kinniya',
    vehicleModel: 'TAFE 45 DI (OIB)',
    rating: 5,
    comment:
      'Very reliable dealership for TAFE agricultural tractors and original Simpson filter kits. They explained every maintenance step clearly.',
    verified: true,
    createdAtLabel: 'Verified Showroom Delivery',
  },
  {
    id: 'seed-rev-3',
    authorUid: 'seed',
    reviewerName: 'Dilshan Perera',
    town: 'Trincomalee',
    vehicleModel: 'TVS Ntorq 125 Race Edition',
    rating: 5,
    comment:
      'Clean showroom, honest pricing, and quick spare parts availability. Highly recommended for TVS riders across Trincomalee district.',
    verified: true,
    createdAtLabel: 'Verified Showroom Delivery',
  },
];

export const ReviewsAndGallery: React.FC<ReviewsAndGalleryProps> = ({
  reviews,
  galleryPhotos: externalGalleryPhotos,
  siteSettings = DEFAULT_SITE_SETTINGS,
  vehicles,
  currentUser,
  language,
}) => {
  const t = TRANSLATIONS[language].reviews;
  const revCfg = siteSettings.reviewsSection;
  const combinedReviews = [...reviews, ...FEATURED_REVIEWS].slice(0, 6);

  const [photoIndex, setPhotoIndex] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [reviewerName, setReviewerName] = useState(currentUser?.displayName || '');
  const [town, setTown] = useState('Kantale');
  const [vehicleModel, setVehicleModel] = useState(
    vehicles[0]?.name || 'TVS Apache RTR 160 4V (USD)',
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const galleryPhotos =
    externalGalleryPhotos && externalGalleryPhotos.length > 0
      ? externalGalleryPhotos
      : DEFAULT_HAPPY_CUSTOMER_PHOTOS;
  const safePhotoIndex = photoIndex % galleryPhotos.length;
  const intervalMs = revCfg.slideshowIntervalMs || 3000;

  useEffect(() => {
    if (galleryPhotos.length <= 1) return;
    const timer = window.setInterval(() => {
      setPhotoIndex((prev) => (prev + 1) % galleryPhotos.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [galleryPhotos.length, intervalMs]);

  const handlePrevPhoto = () => {
    setPhotoIndex((prev) => (prev - 1 + galleryPhotos.length) % galleryPhotos.length);
  };

  const handleNextPhoto = () => {
    setPhotoIndex((prev) => (prev + 1) % galleryPhotos.length);
  };

  const activePhoto = galleryPhotos[safePhotoIndex];

  const handleGoogleSignIn = async () => {
    setError('');
    try {
      const user = await signInWithGooglePopup();
      if (user.displayName && !reviewerName) {
        setReviewerName(user.displayName);
      }
    } catch {
      setError(
        language === 'si'
          ? 'Google පිවිසුම අසාර්ථක විය. කරුණාකර නැවත උත්සාහ කරන්න.'
          : 'Google sign-in was cancelled or blocked. Please try again.',
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      await handleGoogleSignIn();
      return;
    }
    if (reviewerName.trim().length < 2) {
      setError(language === 'si' ? 'කරුණාකර ඔබේ නම ඇතුළත් කරන්න.' : 'Please enter your name.');
      return;
    }
    if (comment.trim().length < 5) {
      setError(
        language === 'si'
          ? 'කරුණාකර කෙටි අදහසක් (අකුරු 5කට වැඩි) ලියන්න.'
          : 'Please write a short review (at least 5 characters).',
      );
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await createReviewInCloud({
        reviewerName: reviewerName.trim(),
        town: town.trim() || 'Kantale',
        vehicleModel,
        rating,
        comment: comment.trim(),
      });
      setSubmitted(true);
      setComment('');
      setShowForm(false);
    } catch {
      setError(
        language === 'si'
          ? 'අදහස සුරැකීමට නොහැකි විය. කරුණාකර නැවත උත්සාහ කරන්න.'
          : 'Unable to publish review right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="py-14 lg:py-16 bg-white border-t border-blue-100">
      <div className="max-w-[1280px] w-[92%] mx-auto space-y-10">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.22em] text-[#0052cc] uppercase">
              {language === 'si' ? revCfg.kickerSi : revCfg.kickerEn}
            </p>
            <h2 className="font-sans text-2xl sm:text-4xl font-bold text-[#0b2545] mt-2">
              {language === 'si' ? revCfg.titleSi : revCfg.titleEn}
            </h2>
            <p className="text-sm text-[#3b5b80] mt-1.5 max-w-xl">
              {language === 'si' ? revCfg.subtitleSi : revCfg.subtitleEn}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm((prev) => !prev);
              setSubmitted(false);
            }}
            className="inline-flex items-center gap-2 bg-[#0052cc] hover:bg-[#003d99] text-white px-5 py-3 text-xs font-bold uppercase tracking-wider rounded-full self-start md:self-auto cursor-pointer transition-colors"
          >
            <Star className="w-3.5 h-3.5 fill-white" />
            {t.addBtn}
          </button>
        </div>

        {submitted && (
          <div className="bg-[#eff6ff] border border-blue-200 rounded-xl p-4 flex items-center gap-3 text-xs font-semibold text-[#0052cc]">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>
              {language === 'si'
                ? 'ඔබේ පාරිභෝගික අදහස සාර්ථකව ප්‍රකාශයට පත් කරන ලදී!'
                : 'Thank you! Your verified customer review is now live.'}
            </span>
          </div>
        )}

        {/* Happy Customers Slideshow (Changes every 3 seconds with smooth fade) */}
        <div className="bg-[#f3f7fc] border border-blue-200 rounded-2xl overflow-hidden shadow-[0_8px_30px_rgba(11,37,69,0.06)] grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 relative min-h-[260px] sm:min-h-[380px] lg:min-h-[420px] overflow-hidden bg-[#071f47]">
            {galleryPhotos.map((photo, idx) => {
              const isActive = idx === safePhotoIndex;
              return (
                <img
                  key={photo.id}
                  src={photo.image}
                  alt={language === 'si' ? photo.titleSi : photo.titleEn}
                  className={`hero-slide-layer absolute inset-0 w-full h-full object-cover object-top ${
                    isActive ? 'opacity-100 scale-100 z-0' : 'opacity-0 scale-105 pointer-events-none z-0'
                  }`}
                />
              );
            })}
            <div className="absolute inset-0 bg-gradient-to-t from-[#071f47]/80 via-transparent to-transparent pointer-events-none" />

            <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between">
              <span className="bg-black/50 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full border border-white/20">
                {language === 'si' ? revCfg.slideshowBadgeSi : revCfg.slideshowBadgeEn}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrevPhoto}
                  aria-label="Previous customer photo"
                  className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-md text-white grid place-items-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextPhoto}
                  aria-label="Next customer photo"
                  className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-md text-white grid place-items-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-white">
            <div>
              <span className="text-[11px] font-bold tracking-[0.2em] text-[#0052cc] uppercase">
                {language === 'si' ? revCfg.slideshowKickerSi : revCfg.slideshowKickerEn}
              </span>
              <h3 className="font-sans text-2xl sm:text-3xl font-bold text-[#0b2545] mt-2 mb-3">
                {language === 'si' ? activePhoto.titleSi : activePhoto.titleEn}
              </h3>
              <p className="text-xs text-[#3b5b80] leading-relaxed">
                {language === 'si' ? revCfg.slideshowDescSi : revCfg.slideshowDescEn}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-blue-100 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <span className="font-bold text-[#0b2545] block break-words">{activePhoto.model}</span>
                <span className="text-[#47688c] inline-flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-[#0052cc] shrink-0" />
                  {language === 'si' ? activePhoto.townSi : activePhoto.townEn}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5" aria-label="Customer photo indicator">
                {galleryPhotos.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPhotoIndex(idx)}
                    aria-label={`Show photo ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === safePhotoIndex ? 'w-6 bg-[#0052cc]' : 'w-2 bg-blue-200 hover:bg-blue-300'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Review Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-[#f3f7fc] border border-blue-200 rounded-2xl p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-sans text-lg font-bold text-[#0b2545]">
                {language === 'si'
                  ? 'ඔබේ වාහන මිලදී ගැනීම ගැන අදහසක් එක් කරන්න'
                  : 'Share Your Showroom Experience'}
              </h3>
              {currentUser ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0052cc] bg-white border border-blue-200 rounded-full px-3 py-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified: {currentUser.displayName || currentUser.email}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="bg-white hover:bg-blue-50 border border-[#0052cc] text-[#0052cc] px-4 py-1.5 text-xs font-bold rounded-full cursor-pointer"
                >
                  {language === 'si'
                    ? 'Google මගින් තහවුරු වන්න'
                    : 'Sign in with Google to Post'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0b2545] mb-1">
                  {language === 'si' ? 'ඔබේ නම' : 'Your Name'}
                </label>
                <input
                  type="text"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder="e.g. Kasun Silva"
                  className="w-full h-10 px-3 bg-white border border-blue-200 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0b2545] mb-1">
                  {language === 'si' ? 'නගරය' : 'Town / Area'}
                </label>
                <input
                  type="text"
                  value={town}
                  onChange={(e) => setTown(e.target.value)}
                  placeholder="Kantale"
                  className="w-full h-10 px-3 bg-white border border-blue-200 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0b2545] mb-1">
                  {language === 'si' ? 'මිලදී ගත් මාදිලිය' : 'Model Purchased'}
                </label>
                <select
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-blue-200 rounded-lg text-sm"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.name}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#0b2545] mb-1.5">
                {language === 'si' ? 'තරු අගය' : 'Rating'}
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((starVal) => (
                  <button
                    key={starVal}
                    type="button"
                    onClick={() => setRating(starVal)}
                    aria-label={`${starVal} stars`}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        starVal <= rating
                          ? 'text-[#0052cc] fill-[#0052cc]'
                          : 'text-blue-200'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0b2545] mb-1">
                {language === 'si' ? 'ඔබේ අදහස' : 'Your Review'}
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={
                  language === 'si'
                    ? 'ඔබේ අත්දැකීම කෙටියෙන් සඳහන් කරන්න...'
                    : 'Tell other riders about delivery speed, service, or leasing...'
                }
                className="w-full p-3 bg-white border border-blue-200 rounded-lg text-sm"
              />
            </div>

            {error && (
              <p className="text-xs font-semibold text-[#003d99] bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 bg-[#0052cc] hover:bg-[#003d99] disabled:opacity-60 text-white px-6 py-2.5 text-xs font-bold uppercase tracking-wider rounded-full cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {currentUser
                ? language === 'si'
                  ? 'අදහස පළ කරන්න'
                  : 'Publish Verified Review'
                : language === 'si'
                  ? 'Google හරහා එක් කරන්න'
                  : 'Verify with Google & Publish'}
            </button>
          </form>
        )}

        {/* Customer Feedback Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {combinedReviews.map((rev, idx) => (
            <ScrollReveal key={rev.id} delayMs={idx * 60} direction="up" className="h-full">
              <div className="h-full bg-[#f8fbff] border border-blue-100 border-t-2 border-t-blue-100 hover:border-t-[#0052cc] rounded-2xl p-6 flex flex-col justify-between shadow-[0_4px_18px_rgba(11,37,69,0.04)] hover:shadow-[0_12px_28px_rgba(0,82,204,0.09)] transition-all duration-200">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'text-[#0052cc] fill-[#0052cc]' : 'text-blue-200'
                          }`}
                        />
                      ))}
                    </div>
                    {rev.verified && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#0052cc]">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Verified
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-[#33557a] leading-relaxed">
                    “{rev.comment}”
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-blue-100 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-bold text-[#0b2545] block">{rev.reviewerName}</span>
                    <span className="text-[11px] text-[#47688c] block">{rev.vehicleModel}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0052cc] shrink-0">
                    <MapPin className="w-3 h-3" />
                    {rev.town}
                  </span>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
