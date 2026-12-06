import { useState, useEffect } from 'react';
import { useLanguage } from '../../context/useLanguage.js';
import { apiUrl } from '../../utils/api.js';

const ProfileDetailsForm = ({ user, token, onUserUpdated }) => {
    const { t } = useLanguage();
    const [form, setForm] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
    });
    const [status, setStatus] = useState({ type: '', text: '' });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!user?.id || !token) return;

        fetch(apiUrl(`/api/users/${user.id}`), {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((res) => (res.ok ? res.json() : Promise.reject()))
            .then((data) => {
                const u = data.user || data;
                setForm({
                    name: u.name || '',
                    email: u.email || '',
                    phone: u.phone || '',
                });
            })
            .catch(() => {});
    }, [user?.id, token]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ type: '', text: '' });
        setSaving(true);

        const payload = {
            name: form.name.trim(),
            email: form.email.trim(),
            phone: form.phone.trim() || null,
        };

        try {
            const response = await fetch(apiUrl(`/api/users/${user.id}`), {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error?.message || data.error || t.serverError);
            }

            onUserUpdated(data.user || { ...user, ...payload });
            setStatus({ type: 'success', text: t.profileUpdated });
        } catch (err) {
            setStatus({ type: 'error', text: err.message || t.serverError });
        } finally {
            setSaving(false);
        }
    };

    return (
        <form className="profile-card" onSubmit={handleSubmit}>
            <h2>{t.personalInfo}</h2>

            <div className="profile-field">
                <label htmlFor="profile-name">{t.fullName}</label>
                <input
                    id="profile-name"
                    type="text"
                    name="name"
                    maxLength={100}
                    value={form.name}
                    onChange={handleChange}
                    placeholder={t.fullNamePlaceholder}
                    required
                />
            </div>

            <div className="profile-field">
                <label htmlFor="profile-email">{t.email}</label>
                <input
                    id="profile-email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder={t.emailPlaceholder}
                    required
                />
            </div>

            <div className="profile-field">
                <label htmlFor="profile-phone">{t.phone}</label>
                <input
                    id="profile-phone"
                    type="tel"
                    name="phone"
                    maxLength={30}
                    value={form.phone}
                    onChange={handleChange}
                    placeholder={t.phonePlaceholder}
                />
            </div>

            {status.text && (
                <p role="alert" className={`profile-msg ${status.type}`}>
                    {status.text}
                </p>
            )}

            <button type="submit" className="profile-save-btn" disabled={saving}>
                {saving ? t.pleaseWait : t.saveChanges}
            </button>
        </form>
    );
};

export default ProfileDetailsForm;