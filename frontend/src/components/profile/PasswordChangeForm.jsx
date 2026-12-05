import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage.js';
import { apiUrl } from '../../utils/api.js';

const PasswordChangeForm = ({ userId, token }) => {
    const { t } = useLanguage();
    const [form, setForm] = useState({ password: '', confirmPassword: '' });
    const [status, setStatus] = useState({ type: '', text: '' });
    const [saving, setSaving] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ type: '', text: '' });

        if (form.password.length < 8) {
            setStatus({ type: 'error', text: t.passwordMinLength });
            return;
        }

        if (form.password !== form.confirmPassword) {
            setStatus({ type: 'error', text: t.passwordsMismatch });
            return;
        }

        setSaving(true);
        try {
            const response = await fetch(apiUrl(`/api/users/${userId}`), {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ password: form.password }),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error?.message || data.error || t.serverError);
            }

            setForm({ password: '', confirmPassword: '' });
            setStatus({ type: 'success', text: t.passwordUpdated });
        } catch (err) {
            setStatus({ type: 'error', text: err.message || t.serverError });
        } finally {
            setSaving(false);
        }
    };

    return (
        <form className="profile-card" onSubmit={handleSubmit}>
            <h2>{t.changePassword}</h2>

            <div className="profile-field">
                <label htmlFor="new-password">{t.newPassword}</label>
                <input
                    id="new-password"
                    type="password"
                    name="password"
                    minLength={8}
                    value={form.password}
                    onChange={handleChange}
                    placeholder={t.passwordPlaceholder}
                    required
                />
            </div>

            <div className="profile-field">
                <label htmlFor="confirm-new-password">{t.confirmNewPassword}</label>
                <input
                    id="confirm-new-password"
                    type="password"
                    name="confirmPassword"
                    minLength={8}
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder={t.passwordPlaceholder}
                    required
                />
            </div>

            {status.text && (
                <p role="alert" className={`profile-msg ${status.type}`}>
                    {status.text}
                </p>
            )}

            <button type="submit" className="profile-save-btn" disabled={saving}>
                {saving ? t.pleaseWait : t.updatePassword}
            </button>
        </form>
    );
};

export default PasswordChangeForm;
