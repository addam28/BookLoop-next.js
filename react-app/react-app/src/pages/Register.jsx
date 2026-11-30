// src/pages/Register.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  BookMarked, 
  User, 
  Mail, 
  Lock, 
  GraduationCap, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  AlertCircle 
} from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    university: '',
    department: '',
    semester: '',
    studentId: '',
    password: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
    if (formError) setFormError('');
  };

  const validate = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required.';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Campus email is required.';
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    const res = await register({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      university: formData.university,
      department: formData.department,
      semester: formData.semester,
      studentId: formData.studentId,
      college: [formData.department, formData.semester, formData.university].filter(Boolean).join(', ')
    });

    if (res && res.success) {
      navigate('/dashboard', { replace: true });
    } else {
      setFormError(res?.error || 'Failed to create account.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 border border-stone-200/90 shadow-sm space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#0F382C] text-amber-300 flex items-center justify-center mx-auto shadow-md shadow-[#0F382C]/20 border border-emerald-900">
            <BookMarked className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-black text-slate-900">
            Student Registration
          </h2>
          <p className="text-stone-500 text-xs">
            Create your account to start buying, selling, and swapping textbooks.
          </p>
        </div>

        {formError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{formError}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Full Name */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Full Name
            </label>
            <div className="relative flex items-center">
              <User className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Aryan Sharma"
                className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-xs focus:outline-hidden ${
                  errors.name
                    ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                    : 'border-stone-200 focus:border-[#0F382C]'
                }`}
              />
            </div>
            {errors.name && (
              <p className="text-[11px] text-rose-500 mt-1">{errors.name}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Campus Email
            </label>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="student@college.edu"
                className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-xs focus:outline-hidden ${
                  errors.email
                    ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                    : 'border-stone-200 focus:border-[#0F382C]'
                }`}
              />
            </div>
            {errors.email && (
              <p className="text-[11px] text-rose-500 mt-1">{errors.email}</p>
            )}
          </div>

          {/* University / College */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              University / College <span className="text-stone-400 font-normal">(Optional)</span>
            </label>
            <div className="relative flex items-center">
              <GraduationCap className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                name="university"
                value={formData.university}
                onChange={handleChange}
                placeholder="e.g. PES University"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#0F382C] text-xs focus:outline-hidden"
              />
            </div>
          </div>

          {/* Department & Semester (2 columns) */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Department <span className="text-stone-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                placeholder="e.g. CSE Department"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#0F382C] text-xs focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Semester <span className="text-stone-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                name="semester"
                value={formData.semester}
                onChange={handleChange}
                placeholder="e.g. Sem 6"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#0F382C] text-xs focus:outline-hidden"
              />
            </div>
          </div>

          {/* Student ID */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Student ID / Roll No <span className="text-stone-400 font-normal">(Optional)</span>
            </label>
            <input
              type="text"
              name="studentId"
              value={formData.studentId}
              onChange={handleChange}
              placeholder="e.g. 2023CS0412"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#0F382C] text-xs focus:outline-hidden"
            />
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-800">
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[11px] text-emerald-800 hover:underline flex items-center gap-1 font-medium"
              >
                {showPassword ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Show</span>
                  </>
                )}
              </button>
            </div>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-xs focus:outline-hidden ${
                  errors.password
                    ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                    : 'border-stone-200 focus:border-[#0F382C]'
                }`}
              />
            </div>
            {errors.password && (
              <p className="text-[11px] text-rose-500 mt-1">{errors.password}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Confirm Password
            </label>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-xs focus:outline-hidden ${
                  errors.confirmPassword
                    ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                    : 'border-stone-200 focus:border-[#0F382C]'
                }`}
              />
            </div>
            {errors.confirmPassword && (
              <p className="text-[11px] text-rose-500 mt-1">{errors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#0F382C] hover:bg-emerald-950 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
          >
            <span>Create Student Account</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 text-center text-xs text-stone-500">
          <span>Already registered? </span>
          <Link to="/login" className="font-bold text-[#0F382C] hover:underline">
            Sign In here
          </Link>
        </div>

      </div>
    </div>
  );
}
