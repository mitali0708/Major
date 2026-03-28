import React, { useState } from 'react'; // 1. useState add karyu
import axios from 'axios'; // 2. axios import karyu
import toast, { Toaster } from 'react-hot-toast'; 
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Autoplay } from 'swiper/modules';
import { FaStar, FaQuoteLeft, FaPlus, FaTimes } from 'react-icons/fa'; 

import 'swiper/css';
import 'swiper/css/pagination';
import './ReviewSection.css';

import bannerImg from '../assets/images/Hero/banner5.png';
import userImg1 from '../assets/images/Testimonial/person1.jpg'; 
import userImg2 from '../assets/images/Testimonial/person2.jpg'; 

const ReviewSection = () => {
  // --- Form mate na states ---
  const [showForm, setShowForm] = useState(false);
  const [reviewData, setReviewData] = useState({
    name: '',
    text: '',
    rating: 5
  });

  const reviews = [
    { id: 1, image: userImg1, text: "Excellent service and pricing!", name: "Jesscia Brown", rating: 5 },
    { id: 2, image: userImg2, text: "The quality is amazing!", name: "Svensi Narola", rating: 5 }
  ];

  // --- Database ma store karva mate nu function ---
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/reviews', reviewData);
      if (res.status === 201) {
        toast.success("Thank you for your review! ⭐");
        setShowForm(false);
        setReviewData({ name: '', text: '', rating: 5 });
      }
    } catch (err) {
      toast.error("Failed to submit review. Try again!");
    }
  };

  return (
    <section className="main-review-section" style={{ backgroundImage: `url(${bannerImg})` }}>
      <Toaster position="top-right" />
      
      <div className="review-container">
        
        {/* ⭐ ADD REVIEW BUTTON */}
        <div className="add-review-btn-wrapper" style={{ textAlign: 'center', marginBottom: '30px' }}>
          <button className="add-review-trigger" onClick={() => setShowForm(true)}>
            <FaPlus /> Share Your Experience
          </button>
        </div>

        {/* ⭐ REVIEW FORM POPUP (Modal) */}
        {showForm && (
          <div className="review-modal-overlay">
            <div className="review-modal">
              <button className="close-modal" onClick={() => setShowForm(false)}><FaTimes /></button>
              <h3>Write a Review</h3>
              <form onSubmit={handleReviewSubmit}>
                <input 
                  type="text" placeholder="Your Name" required 
                  value={reviewData.name}
                  onChange={(e) => setReviewData({...reviewData, name: e.target.value})}
                />
                <select 
                  value={reviewData.rating}
                  onChange={(e) => setReviewData({...reviewData, rating: e.target.value})}
                >
                  <option value="5">5 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="3">3 Stars</option>
                  <option value="2">2 Stars</option>
                  <option value="1">1 Star</option>
                </select>
                <textarea 
                  placeholder="Tell us what you think..." required
                  value={reviewData.text}
                  onChange={(e) => setReviewData({...reviewData, text: e.target.value})}
                ></textarea>
                <button type="submit" className="submit-btn">Submit Now</button>
              </form>
            </div>
          </div>
        )}

        {/* Existing Swiper Code */}
        <Swiper modules={[Pagination, Autoplay]} pagination={{ clickable: true }} autoplay={{ delay: 5000 }} loop={true} className="mySwiper">
          {reviews.map((review) => (
            <SwiperSlide key={review.id}>
              <div className="review-content">
                <div className="review-image-wrapper">
                  <img src={review.image} alt={review.name} className="review-img" />
                </div>
                <div className="review-text-box">
                  <FaQuoteLeft className="quote-icon" />
                  <h2 className="review-title">Check what our <span className="gradient-text">users Saying :~</span></h2>
                  <div className="star-rating">
                    {[...Array(review.rating)].map((_, i) => <FaStar key={i} className="star-icon" />)}
                  </div>
                  <p className="review-desc">{review.text}</p>
                  <h4 className="review-author">{review.name}</h4>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};

export default ReviewSection;