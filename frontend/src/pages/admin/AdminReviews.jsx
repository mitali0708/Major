import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import { FaTrash, FaStar } from 'react-icons/fa';
import './AdminReviews.css'; // Nichhe vali CSS ama muko

const AdminReviews = () => {
    const [reviews, setReviews] = useState([]);

    // Function to fetch reviews from DB
    const getAllReviews = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/all-reviews');
            setReviews(res.data);
        } catch (err) {
            console.log("Fetch error", err);
        }
    };

    useEffect(() => {
        getAllReviews();
    }, []);

    // Function to delete review
    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this review?")) {
            try {
                await axios.delete(`http://localhost:5000/api/delete-review/${id}`);
                toast.success("Review deleted!");
                getAllReviews(); // Refresh list after delete
            } catch (err) {
                toast.error("Failed to delete");
            }
        }
    };

    return (
        <div className="admin-reviews-page">
            <Toaster />
            <div className="admin-header">
                <h2>User Reviews Management</h2>
                <p>Total Reviews: {reviews.length}</p>
            </div>

            <div className="table-wrapper">
                <table className="review-table">
                    <thead>
                        <tr>
                            <th>User Name</th>
                            <th>Rating</th>
                            <th>Comment</th>
                            <th>Date</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reviews.length > 0 ? (
                            reviews.map((rev) => (
                                <tr key={rev._id}>
                                    <td><strong>{rev.name}</strong></td>
                                    <td>
                                        <span className="rating-badge">
                                            {rev.rating} <FaStar className="s-icon" />
                                        </span>
                                    </td>
                                    <td className="msg-cell">{rev.text}</td>
                                    <td>{new Date(rev.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <button className="del-btn" onClick={() => handleDelete(rev._id)}>
                                            <FaTrash />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr><td colSpan="5">No reviews found in database.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminReviews;