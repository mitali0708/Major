import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import { Trash2, Mail, Calendar, User } from 'lucide-react';
import './AdminContacts.css';

const AdminContacts = () => {
    const [contacts, setContacts] = useState([]);

    const fetchContacts = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/contact/all-contacts');
            setContacts(res.data);
        } catch (err) {
            console.error("Error fetching data");
        }
    };

    useEffect(() => {
        fetchContacts();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm("Delete this message?")) {
            try {
                await axios.delete(`http://localhost:5000/api/delete-contact/${id}`);
                toast.success("Message Deleted");
                fetchContacts();
            } catch (err) {
                toast.error("Failed to delete");
            }
        }
    };

    return (
        <div className="admin-contact-container">
            <Toaster />
            <div className="admin-header">
                <h2>Customer Inquiries</h2>
                <p>Total Messages: {contacts.length}</p>
            </div>

            <div className="contact-list">
                {contacts.length > 0 ? (
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th><User size={16} /> Name</th>
                                <th><Mail size={16} /> Email</th>
                                <th>Subject</th>
                                <th>Message</th>
                                <th><Calendar size={16} /> Date</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {contacts.map((c) => (
                                <tr key={c._id}>
                                    <td><strong>{c.name}</strong></td>
                                    <td>{c.email}</td>
                                    <td><span className="subject-tag">{c.subject}</span></td>
                                    <td className="msg-text">{c.message}</td>
                                    <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <button className="del-icon-btn" onClick={() => handleDelete(c._id)}>
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="no-data">No messages found.</div>
                )}
            </div>
        </div>
    );
};

export default AdminContacts;