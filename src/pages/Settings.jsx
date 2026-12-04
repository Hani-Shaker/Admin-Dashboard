
import { toast } from 'react-toastify';
import { ADMIN_ONLY_MESSAGE } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
    UserRound,
    Bell,
    Palette,
    ShieldCheck,
    Store,
} from 'lucide-react';

import './settings.css';

export default function Settings() {
    const { user, isAdmin } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const onSave = () => {
        if (!isAdmin) toast.error(ADMIN_ONLY_MESSAGE);
    };

    return (
        <div className="settings-page">

            <div className="settings-header">
                <h1>Settings</h1>
                <p>
                    Manage your store preferences and account settings.
                </p>
            </div>

            <div className="settings-content">
                {/* Profile Settings */}
                <section className="settings-card">
                    <div className="settings-card-header">
                        <UserRound />
                        <h2>Profile Settings</h2>
                    </div>

                    <div className="settings-form">
                        <div className="settings-field">
                            <label>Full Name</label>
                            <input
                                type="text"
                                defaultValue={user?.username || user?.name || ''}
                                placeholder="Enter your name"
                            />
                        </div>

                        <div className="settings-field">
                            <label>Email Address</label>
                            <input
                                type="email"
                                defaultValue={user?.email || ''}
                                placeholder="Enter your email"
                            />
                        </div>

                        <div className="settings-field">
                            <label>Phone Number</label>
                            <input
                                type="tel"
                                placeholder="Enter your phone"
                            />
                        </div>

                        <button type="button" onClick={onSave} className="settings-save-btn">
                            Save Changes
                        </button>
                    </div>
                </section>

                <section className="settings-card">
                    <div className="settings-card-header">
                        <Bell />
                        <h2>Notifications</h2>
                    </div>

                    <div className="settings-options">
                        <div className="settings-option">
                            <div>
                                <h3>Email Notifications</h3>
                                <p>Receive updates through email</p>
                            </div>

                            <label className="settings-switch">
                                <input type="checkbox" defaultChecked />
                                <span></span>
                            </label>
                        </div>

                        <div className="settings-option">
                            <div>
                                <h3>New Orders Alerts</h3>
                                <p>Get notified when a new order arrives</p>
                            </div>

                            <label className="settings-switch">
                                <input type="checkbox" defaultChecked />
                                <span></span>
                            </label>
                        </div>

                        <div className="settings-option">
                            <div>
                                <h3>Low Stock Alerts</h3>
                                <p>Get notified when products are running low</p>
                            </div>

                            <label className="settings-switch">
                                <input type="checkbox" />
                                <span></span>
                            </label>
                        </div>
                    </div>
                </section>

                <section className="settings-card">
                    <div className="settings-card-header">
                        <Palette />
                        <h2>Appearance</h2>
                    </div>

                    <div className="settings-options">
                        <div className="settings-option">
                            <div>
                                <h3>Dashboard Theme</h3>
                                <p>Choose your preferred dashboard appearance</p>
                            </div>

                            <select
                                value={theme}
                                onChange={(e) => e.target.value !== theme && toggleTheme()}
                                className="settings-select"
                            >
                                <option value="light">Light Mode</option>
                                <option value="dark">Dark Mode</option>
                            </select>
                        </div>

                        <div className="settings-option">
                            <div>
                                <h3>Compact Sidebar</h3>
                                <p>Use a smaller sidebar layout</p>
                            </div>

                            <label className="settings-switch">
                                <input type="checkbox" />
                                <span></span>
                            </label>
                        </div>
                    </div>
                </section>

                <section className="settings-card">
                    <div className="settings-card-header">
                        <ShieldCheck />
                        <h2>Security</h2>
                    </div>

                    <div className="settings-form">
                        <div className="settings-field">
                            <label>Current Password</label>
                            <input
                                type="password"
                                placeholder="Enter current password"
                            />
                        </div>

                        <div className="settings-field">
                            <label>New Password</label>
                            <input
                                type="password"
                                placeholder="Enter new password"
                            />
                        </div>

                        <div className="settings-field">
                            <label>Confirm New Password</label>
                            <input
                                type="password"
                                placeholder="Confirm new password"
                            />
                        </div>

                        <button type="button" onClick={onSave} className="settings-save-btn">
                            Update Password
                        </button>
                    </div>
                </section>

                <section className="settings-card">
                    <div className="settings-card-header">
                        <Store />
                        <h2>Store Information</h2>
                    </div>

                    <div className="settings-form">
                        <div className="settings-field">
                            <label>Store Name</label>
                            <input
                                type="text"
                                defaultValue="Seven STORE"
                                placeholder="Enter store name"
                            />
                        </div>

                        <div className="settings-field">
                            <label>Store Email</label>
                            <input
                                type="email"
                                defaultValue="support@sevenstore.com"
                                placeholder="Enter store email"
                            />
                        </div>

                        <div className="settings-field">
                            <label>Phone Number</label>
                            <input
                                type="tel"
                                placeholder="Enter store phone"
                            />
                        </div>

                        <div className="settings-field">
                            <label>Store Address</label>
                            <textarea
                                rows="3"
                                placeholder="Enter store address"
                            />
                        </div>

                        <button type="button" onClick={onSave} className="settings-save-btn">
                            Save Store Information
                        </button>
                    </div>
                </section>

            </div>
        </div>
    );
}
