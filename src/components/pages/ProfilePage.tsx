import React, { useState, useEffect } from 'react';
import { 
  Phone, 
  Mail, 
  LogOut, 
  Check,
  MapPin,
  Plus,
  Trash2,
  X,
  AlertCircle,
  Home,
  Briefcase,
  Users,
  ShieldCheck,
  Smartphone,
  Save,
  LogIn,
  Building,
  Navigation,
  User,
  Sparkles
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { NAIROBI_NEIGHBORHOODS } from '../../data/neighborhoods';
import { MPesaLogo } from '../icons/MPesaLogo';
import savannahLogo from '../../assets/images/savannah_logo.png';
import mpesaLogoImg from '../../assets/images/mpesa_logo.png';
import arcanaDoorImg from '../../assets/images/arcana_door.png';

export const ProfilePage: React.FC = () => {
  const {
    currentUser,
    signOut,
    signInWithGoogle,
    updateUserProfile,
    savedAddresses,
    setSavedAddresses,
    activeSavedAddress,
    selectAddress,
    addSavedAddress,
    setViewMode,
    setActiveMobileTab,
    showToast
  } = useStore();

  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);

  // Basic Information & Mobile State
  const [phoneInput, setPhoneInput] = useState('');
  const [isMpesaSame, setIsMpesaSame] = useState(true);
  const [mpesaPhoneInput, setMpesaPhoneInput] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [isArcanaMember, setIsArcanaMember] = useState(false);
  const [isSavingBasicInfo, setIsSavingBasicInfo] = useState(false);

  // Delivery Addresses Container State
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newLabel, setNewLabel] = useState('Home');
  const [newRegion, setNewRegion] = useState('Kilimani');
  const [newStreet, setNewStreet] = useState('');
  const [newApartment, setNewApartment] = useState('');
  const [newInstructions, setNewInstructions] = useState('');
  const [addressFormError, setAddressFormError] = useState('');

  const normalizeKenyaPhone = (phone?: string): string => {
    if (!phone) return '';
    const digits = phone.replace(/\D/g, '');
    if (digits.startsWith('254') && digits.length >= 11) {
      return ('0' + digits.slice(3)).slice(0, 10);
    }
    return digits.slice(0, 10);
  };

  const sanitizePhoneInput = (val: string): string => {
    let digits = val.replace(/\D/g, '');
    if (digits.startsWith('254')) {
      digits = '0' + digits.slice(3);
    }
    return digits.slice(0, 10);
  };

  // Sync state when currentUser changes
  useEffect(() => {
    if (currentUser) {
      setPhoneInput(normalizeKenyaPhone(currentUser.phone));
      setIsMpesaSame(currentUser.isMpesaSame ?? true);
      setMpesaPhoneInput(normalizeKenyaPhone(currentUser.mpesaPhone || currentUser.phone));
      setIsArcanaMember(currentUser.isArcanaMember ?? false);
    }
  }, [currentUser]);

  const handleSaveBasicInfo = () => {
    setPhoneError('');

    const cleanPhone = phoneInput.trim();
    if (cleanPhone) {
      if (cleanPhone.length !== 10 || (!cleanPhone.startsWith('01') && !cleanPhone.startsWith('07'))) {
        setPhoneError('Mobile number must be 10 digits starting with 01 or 07 (e.g. 0712345678 or 0112345678)');
        return;
      }
    }

    let finalMpesa = cleanPhone;
    if (!isMpesaSame && cleanPhone) {
      const cleanMpesa = mpesaPhoneInput.trim();
      if (cleanMpesa.length !== 10 || (!cleanMpesa.startsWith('01') && !cleanMpesa.startsWith('07'))) {
        setPhoneError('Safaricom M-Pesa number must be 10 digits starting with 01 or 07 (e.g. 0712345678 or 0112345678)');
        return;
      }
      finalMpesa = cleanMpesa;
    }

    setIsSavingBasicInfo(true);
    updateUserProfile({
      phone: cleanPhone || undefined,
      isMpesaSame,
      mpesaPhone: finalMpesa || undefined,
      isArcanaMember,
    });
    showToast('Basic information and mobile details saved', 'success');
    setTimeout(() => {
      setIsSavingBasicInfo(false);
    }, 400);
  };

  const handleSignOut = async () => {
    await signOut();
    setViewMode('store');
    setActiveMobileTab('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoogleSignIn = async () => {
    setIsLoadingGoogle(true);
    try {
      await signInWithGoogle();
    } finally {
      setIsLoadingGoogle(false);
    }
  };

  // Addresses Handlers
  const getAddressIcon = (label?: string) => {
    const key = (label || '').toLowerCase();
    if (key.includes('home')) {
      return <Home className="w-4 h-4 text-emerald-700 shrink-0" />;
    }
    if (key.includes('work') || key.includes('office')) {
      return <Briefcase className="w-4 h-4 text-stone-600 shrink-0" />;
    }
    if (key.includes('friend') || key.includes('family')) {
      return <Users className="w-4 h-4 text-stone-600 shrink-0" />;
    }
    return <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />;
  };

  const handleDeleteAddress = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const addressToDelete = savedAddresses.find(a => a.id === id);
    setSavedAddresses(prev => prev.filter(a => a.id !== id));
    if (activeSavedAddress?.id === id) {
      const remaining = savedAddresses.filter(a => a.id !== id);
      if (remaining.length > 0) {
        selectAddress(remaining[0].id);
      }
    }
    showToast(`Removed "${addressToDelete?.label || 'Address'}"`, 'info');
  };

  const handleOpenAddAddress = () => {
    if (savedAddresses.length >= 4) {
      showToast('Maximum of 4 saved addresses allowed', 'warning');
      return;
    }
    setIsAddingAddress(true);
    setAddressFormError('');
  };

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (savedAddresses.length >= 4) {
      setAddressFormError('Maximum of 4 saved addresses allowed. Please remove one first.');
      return;
    }
    if (!newLabel.trim()) {
      setAddressFormError('Please provide an address label (e.g. Home, Work).');
      return;
    }
    if (!newStreet.trim()) {
      setAddressFormError('Please enter street or road name.');
      return;
    }
    if (!newApartment.trim()) {
      setAddressFormError('Please enter building, apartment, or house details.');
      return;
    }

    addSavedAddress({
      label: newLabel.trim(),
      tag: newLabel.trim(),
      region: newRegion,
      street: newStreet.trim(),
      apartment: newApartment.trim(),
      reference: '',
      instructions: newInstructions.trim()
    });

    setIsAddingAddress(false);
    setNewLabel('Home');
    setNewStreet('');
    setNewApartment('');
    setNewInstructions('');
    setAddressFormError('');
    showToast('Address added to your profile', 'success');
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setViewMode('store');
        setActiveMobileTab('shop');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200"
      onClick={() => {
        setViewMode('store');
        setActiveMobileTab('shop');
      }}
      onTouchMove={(e) => { if (e.target === e.currentTarget) e.preventDefault(); }}
      role="dialog"
      aria-modal="true"
      aria-label="User Profile"
    >
      <div
        className="relative w-full sm:w-[90vw] md:w-[75vw] lg:w-[60vw] max-w-4xl h-full bg-[#FBF9F5] rounded-none shadow-2xl flex flex-col border-l border-stone-200 animate-in slide-in-from-right duration-300 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="bg-white border-b border-stone-200 px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between shrink-0 shadow-2xs">
          <div>
            <h2 className="font-display font-bold text-base sm:text-lg text-stone-900 leading-tight">
              User Profile
            </h2>
            <p className="text-[11px] text-stone-500">
              Your basic, payment and delivery info
            </p>
          </div>

          <div className="flex items-center gap-2">
            {currentUser && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg border border-rose-200 transition-colors cursor-pointer"
                title="Signout"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>Signout</span>
              </button>
            )}
            <button
              onClick={() => {
                setViewMode('store');
                setActiveMobileTab('shop');
              }}
              className="w-8 h-8 rounded-full hover:bg-stone-100 active:scale-95 text-stone-500 hover:text-stone-800 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close"
              title="Close profile"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 py-5 sm:py-6 space-y-6">
          {!currentUser ? (
            /* First-Time Onboarding / Google Auth Sign In (No boilerplate cards) */
            <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-10 shadow-xs max-w-md mx-auto text-center space-y-6 animate-in fade-in">
              <div className="flex justify-center">
                <img
                  src={savannahLogo}
                  alt="Savannah Fresh"
                  className="h-16 w-auto max-w-[220px] object-contain drop-shadow-xs"
                />
              </div>

              <div className="space-y-2">
                <h3 className="font-display font-bold text-lg sm:text-xl text-stone-900">
                  Welcome to Savannah Fresh
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-sm mx-auto">
                  Sign in with Google to securely load your KYC profile, save your Safaricom M-Pesa payment number, and manage delivery addresses.
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isLoadingGoogle}
                  className="w-full flex items-center justify-center gap-3 py-3 px-5 rounded-xl bg-[#173b28] hover:bg-[#122e20] active:scale-98 text-white font-semibold text-sm shadow-sm hover:shadow transition-all cursor-pointer disabled:opacity-60"
                  aria-label="Sign in with Google"
                >
                  <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                  </div>
                  <span>{isLoadingGoogle ? 'Connecting with Google...' : 'Sign in with Google'}</span>
                </button>
              </div>

              <div className="pt-2 border-t border-stone-100 flex items-center justify-center gap-2 text-[11px] text-stone-500">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Instant KYC identity verification &amp; secure session</span>
              </div>
            </div>
          ) : (
            /* Signed In: The 3 Dedicated Profile Areas / Containers */
            <div className="space-y-6">
              
              {/* =========================================================================
                  CONTAINER 1: BASIC INFORMATION (KYC, MOBILE & MPESA, MEMBERSHIP)
                  ========================================================================= */}
              <section className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
                {/* Container Header */}
                <div className="px-5 py-3.5 bg-gradient-to-r from-stone-50 to-emerald-50/30 border-b border-stone-200/80 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#173b28] text-white flex items-center justify-center shadow-2xs">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-sm sm:text-base text-stone-900 leading-tight">
                        Basic Information
                      </h3>
                      <p className="text-[11px] text-stone-500">
                        Provided via Google signup and your saved details
                      </p>
                    </div>
                  </div>
                </div>

                {/* Container Body - Unified Identity, Contact & Payment */}
                <div className="p-5 sm:p-6 space-y-3">
                  {/* Identity & KYC Info */}
                  <div className="flex items-center gap-4 flex-wrap sm:flex-nowrap">
                    {currentUser.avatarUrl ? (
                      <div className="relative shrink-0">
                        <img
                          src={currentUser.avatarUrl}
                          alt={currentUser.name}
                          className="w-14 h-14 rounded-full object-cover border-2 border-emerald-700/20 shadow-xs"
                        />
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-600 border-2 border-white flex items-center justify-center text-white">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-[#173b28] text-white flex items-center justify-center text-lg font-bold font-display shadow-xs shrink-0">
                        {currentUser.name
                          ? currentUser.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                          : 'SF'}
                      </div>
                    )}

                    <div className="space-y-1 flex-1 min-w-0">
                      <h4 className="font-display font-bold text-base sm:text-lg text-stone-900 truncate">
                        {currentUser.name}
                      </h4>

                      <div className="flex flex-wrap items-center gap-y-1.5 gap-x-3.5 text-xs text-stone-600 pt-0.5">
                        {/* Email */}
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span>{currentUser.email}</span>
                        </div>

                        {/* Gender */}
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span className="text-stone-500">Gender:</span>
                          <span className="font-medium text-stone-800">{currentUser.gender || 'Male'}</span>
                        </div>
                      </div>

                      {/* Savannah Arcana Member Toggle */}
                      <div className="pt-1">
                        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isArcanaMember}
                            onClick={() => setIsArcanaMember(!isArcanaMember)}
                            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                              isArcanaMember ? 'bg-[#173b28]' : 'bg-stone-300'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                                isArcanaMember ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                          <span className="inline-flex items-center gap-1.5">
                            <img 
                              src={arcanaDoorImg} 
                              alt="Arcana" 
                              className={`w-3.5 h-3.5 object-contain shrink-0 rounded-xs transition-opacity ${!isArcanaMember ? 'opacity-70 grayscale-[20%]' : ''}`} 
                            />
                            <span className={isArcanaMember ? "text-[11px] font-semibold text-stone-800" : "text-[10px] font-medium text-stone-500"}>
                              {isArcanaMember ? 'Savannah Arcana Member' : 'Not a Savannah Arcana Member'}
                            </span>
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>

                  {phoneError && (
                    <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{phoneError}</span>
                    </div>
                  )}

                  {/* Compact Mobile Phone & M-Pesa Section */}
                  <div className="space-y-2 pt-0.5">
                    {/* Mobile Phone Input */}
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-stone-700">
                        Mobile Phone Number
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                          <Phone className="w-4 h-4" />
                        </div>
                        <input
                          type="tel"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={10}
                          value={phoneInput}
                          onChange={(e) => {
                            setPhoneInput(sanitizePhoneInput(e.target.value));
                            setPhoneError('');
                          }}
                          placeholder="e.g. 0712345678 or 0112345678"
                          className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#173b28]/20 focus:border-[#173b28] font-mono shadow-2xs"
                        />
                      </div>
                    </div>

                    {/* M-Pesa Toggle Row: Leading Image, Text, and Toggle in a Row */}
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2.5">
                        <img src={mpesaLogoImg} alt="M-Pesa" className="h-6 sm:h-7 w-auto object-contain shrink-0" />
                        <span className="text-xs font-medium text-stone-800">
                          This is my Safaricom M-Pesa number
                        </span>
                      </div>

                      {/* Toggle Switch */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isMpesaSame}
                        onClick={() => setIsMpesaSame(!isMpesaSame)}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                          isMpesaSame ? 'bg-[#009A44]' : 'bg-stone-300'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                            isMpesaSame ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    {/* When toggled OFF: provide M-Pesa number input area with leading M-Pesa image */}
                    {!isMpesaSame && (
                      <div className="pt-1.5 space-y-1 animate-in fade-in slide-in-from-top-1 duration-200">
                        <div className="flex items-center justify-between">
                          <label className="block text-[11px] font-semibold text-stone-700">
                            Specify Safaricom M-Pesa Number
                          </label>
                          <span className={`text-[10px] font-mono ${
                            mpesaPhoneInput.length === 10 && (mpesaPhoneInput.startsWith('01') || mpesaPhoneInput.startsWith('07'))
                              ? 'text-emerald-700 font-semibold'
                              : mpesaPhoneInput.length > 0
                              ? 'text-amber-600'
                              : 'text-stone-400'
                          }`}>
                            {mpesaPhoneInput.length}/10 digits
                          </span>
                        </div>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                            <img src={mpesaLogoImg} alt="M-Pesa" className="h-5 w-auto object-contain shrink-0" />
                          </div>
                          <input
                            type="tel"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            maxLength={10}
                            value={mpesaPhoneInput}
                            onChange={(e) => {
                              setMpesaPhoneInput(sanitizePhoneInput(e.target.value));
                              setPhoneError('');
                            }}
                            placeholder="e.g. 0712345678 or 0112345678"
                            className="w-full pl-18 pr-3 py-2 text-xs sm:text-sm rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-[#009A44] font-mono shadow-2xs"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Container Footer */}
                <div className="px-5 pb-4 pt-1 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={handleSaveBasicInfo}
                    disabled={isSavingBasicInfo}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#173b28] hover:bg-[#122e20] active:scale-95 px-3.5 py-1.5 rounded-lg shadow-2xs transition-all cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSavingBasicInfo ? 'Saving...' : 'Save'}</span>
                  </button>
                </div>
              </section>

              {/* =========================================================================
                  CONTAINER 3: MAXIMUM OF 4 ADDRESSES
                  ========================================================================= */}
              <section className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
                {/* Container Header */}
                <div className="px-5 py-3.5 bg-gradient-to-r from-stone-50 to-emerald-50/20 border-b border-stone-200/80 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#173b28] text-white flex items-center justify-center shadow-2xs">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display font-bold text-sm sm:text-base text-stone-900 leading-tight">
                          Delivery Addresses
                        </h3>
                        <span className="text-xs font-bold text-[#173b28]">
                          ({savedAddresses.length}/4 saved)
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500">
                        Add a maximum of 4 frequent drop-off locations
                      </p>
                    </div>
                  </div>
                </div>

                {/* Container Body */}
                <div className="p-5 sm:p-6 space-y-4">
                  {/* Notice if 4/4 limit reached */}
                  {savedAddresses.length >= 4 && !isAddingAddress && (
                    <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-800 text-xs flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                        <span>Maximum of 4 delivery addresses reached. Delete an existing address to add a new one.</span>
                      </div>
                    </div>
                  )}

                  {/* Delivery Addresses Modal */}
                  {isAddingAddress && (
                    <div 
                      className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
                      onClick={() => {
                        setIsAddingAddress(false);
                        setAddressFormError('');
                      }}
                      role="dialog"
                      aria-modal="true"
                      aria-label="Delivery Addresses Modal"
                    >
                      <div 
                        className="bg-white rounded-2xl shadow-2xl border border-stone-200 w-full max-w-lg p-5 sm:p-6 space-y-4 animate-in zoom-in-95 duration-150 overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-[#173b28] text-white flex items-center justify-center shadow-2xs">
                              <MapPin className="w-4 h-4" />
                            </div>
                            <div>
                              <h4 className="font-display font-bold text-sm sm:text-base text-stone-900 leading-tight">
                                Delivery Addresses Modal
                              </h4>
                              <p className="text-[11px] text-stone-500">
                                Add delivery address ({savedAddresses.length + 1} of 4)
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingAddress(false);
                              setAddressFormError('');
                            }}
                            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
                            aria-label="Close dialog"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        {addressFormError && (
                          <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{addressFormError}</span>
                          </div>
                        )}

                        <form onSubmit={handleSaveNewAddress} className="space-y-3.5 text-xs">
                          {/* Label Preset Buttons */}
                          <div>
                            <label className="block text-[11px] font-semibold text-stone-700 mb-1.5">
                              Address Label
                            </label>
                            <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                              {['Home', 'Work', 'Friend', 'Family'].map(preset => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => setNewLabel(preset)}
                                  className={`text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                                    newLabel === preset 
                                      ? 'bg-[#173b28] text-white border-[#173b28] font-semibold' 
                                      : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300'
                                  }`}
                                >
                                  {preset}
                                </button>
                              ))}
                            </div>
                            <input
                              type="text"
                              value={newLabel}
                              onChange={e => setNewLabel(e.target.value)}
                              placeholder="e.g. Home, Work, Gym"
                              className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-[#173b28]"
                              required
                            />
                          </div>

                          {/* Neighborhood & Street */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                Nairobi Neighborhood / Zone
                              </label>
                              <select
                                value={newRegion}
                                onChange={e => setNewRegion(e.target.value)}
                                className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-[#173b28] cursor-pointer"
                              >
                                {NAIROBI_NEIGHBORHOODS.map((nh: any) => {
                                  const name = nh.name.split('&')[0].trim();
                                  return (
                                    <option key={nh.id} value={name}>
                                      {nh.name} ({nh.zone})
                                    </option>
                                  );
                                })}
                              </select>
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                Street / Road
                              </label>
                              <input
                                type="text"
                                value={newStreet}
                                onChange={e => setNewStreet(e.target.value)}
                                placeholder="e.g. Dennis Pritt Road"
                                className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-[#173b28]"
                                required
                              />
                            </div>
                          </div>

                          {/* Building / Apartment */}
                          <div>
                            <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                              Building / Apartment / House #
                            </label>
                            <input
                              type="text"
                              value={newApartment}
                              onChange={e => setNewApartment(e.target.value)}
                              placeholder="e.g. Silver Oak Court, Apartment 3B"
                              className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-[#173b28]"
                              required
                            />
                          </div>

                          {/* Drop-off Instructions */}
                          <div>
                            <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                              Drop-off Instructions (Optional)
                            </label>
                            <input
                              type="text"
                              value={newInstructions}
                              onChange={e => setNewInstructions(e.target.value)}
                              placeholder="e.g. Ring buzzer 3B. Leave with reception if away."
                              className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-[#173b28]"
                            />
                          </div>

                          {/* Form Actions */}
                          <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
                            <button
                              type="button"
                              onClick={() => {
                                setIsAddingAddress(false);
                                setAddressFormError('');
                              }}
                              className="px-3.5 py-1.5 text-xs text-stone-600 hover:text-stone-800 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 cursor-pointer transition-colors"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-4 py-1.5 text-xs font-semibold text-white bg-[#173b28] hover:bg-[#122e20] rounded-lg shadow-2xs cursor-pointer active:scale-98 transition-all"
                            >
                              Save Address ({savedAddresses.length + 1}/4)
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}

                  {/* Empty State when 0 addresses exist */}
                  {savedAddresses.length === 0 && !isAddingAddress ? (
                    <div className="bg-stone-50/70 rounded-xl border border-dashed border-stone-300 p-8 text-center space-y-3">
                      <div className="w-11 h-11 rounded-full bg-emerald-100 text-[#173b28] mx-auto flex items-center justify-center shadow-2xs">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-display font-bold text-stone-900 text-sm sm:text-base">
                          No delivery addresses added yet
                        </h4>
                        <p className="text-xs text-stone-500 max-w-sm mx-auto">
                          You haven&apos;t created any delivery addresses yet. Add your primary home, work, or family address (up to 4) for one-click checkout.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleOpenAddAddress}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#173b28] hover:bg-[#122e20] text-white text-xs font-semibold shadow-2xs cursor-pointer active:scale-98 transition-all"
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>Add First Address (1 of 4)</span>
                      </button>
                    </div>
                  ) : (
                    /* Saved Addresses List / Grid */
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {savedAddresses.map((addr) => {
                        const Icon = getAddressIcon(addr.label);
                        const isSelected = activeSavedAddress?.id === addr.id;

                        return (
                          <div
                            key={addr.id}
                            onClick={() => selectAddress(addr.id)}
                            className={`group relative flex flex-col justify-between p-3.5 rounded-xl border transition-all cursor-pointer text-left ${
                              isSelected
                                ? 'bg-emerald-50/30 border-emerald-700 shadow-xs ring-1 ring-emerald-700/20'
                                : 'bg-white hover:bg-stone-50/80 border-stone-200/90 hover:border-stone-300 shadow-2xs'
                            }`}
                          >
                            <div className="space-y-1.5">
                              {/* Header Row */}
                              <div className="flex items-center justify-between gap-1.5">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  {Icon}
                                  <span className="font-display font-bold text-stone-900 text-xs truncate">
                                    {addr.label}
                                  </span>
                                  {isSelected && (
                                    <span className="text-[9.5px] font-semibold bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded shrink-0">
                                      Default
                                    </span>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={(e) => handleDeleteAddress(addr.id, e)}
                                  className="w-6 h-6 flex items-center justify-center rounded text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                                  title={`Delete ${addr.label}`}
                                  aria-label={`Delete ${addr.label}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              {/* Street & Region */}
                              <div>
                                <div className="text-stone-900 text-xs font-semibold leading-snug">
                                  {addr.street}
                                </div>
                                <div className="text-emerald-800 text-[11px] font-medium">
                                  {addr.region}, Nairobi
                                </div>
                              </div>

                              {/* Apartment */}
                              <div className="text-stone-600 text-xs">
                                {addr.apartment}
                              </div>

                              {/* Instructions */}
                              {addr.instructions && (
                                <div className="text-[10px] text-stone-500 italic pt-0.5">
                                  &ldquo;{addr.instructions}&rdquo;
                                </div>
                              )}
                            </div>

                            {/* Select / Default status footer */}
                            <div className="mt-3 pt-2 border-t border-stone-100 flex items-center justify-between text-[11px]">
                              {isSelected ? (
                                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                                  <Check className="w-3 h-3 stroke-[3]" />
                                  <span>Selected for delivery</span>
                                </span>
                              ) : (
                                <span className="text-stone-400 group-hover:text-stone-600 transition-colors">
                                  Click to set as default
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>

            </div>
          )}
        </div>
      </div>
    </div>
  );
};
