import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import api from '../../services/api.js';
import {
  BookOpen,
  Search,
  CheckCircle2,
  Clock,
  ArrowRight,
  AlertCircle,
  Award,
  Sparkles,
  CreditCard,
  Tag,
  ShieldCheck,
  X,
  ShoppingBag,
} from 'lucide-react';

export const StudentCoursesPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'ENROLLED' | 'CATALOG'>('ENROLLED');
  const [courses, setCourses] = useState<any[]>([]);
  const [catalog, setCatalog] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filterTab, setFilterTab] = useState<'ALL' | 'IN_PROGRESS' | 'COMPLETED'>('ALL');

  // Checkout Modal State
  const [selectedCourseForPurchase, setSelectedCourseForPurchase] = useState<any>(null);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState<any>(null);

  const fetchEnrolledCourses = async () => {
    try {
      setLoading(true);
      const res = await api.get('/student/courses');
      setCourses(res.data?.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch enrolled courses.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCatalog = async () => {
    try {
      setLoading(true);
      const res = await api.get('/student/catalog');
      setCatalog(res.data?.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch course catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'ENROLLED') {
      fetchEnrolledCourses();
    } else {
      fetchCatalog();
    }
  }, [activeTab]);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim() || !selectedCourseForPurchase) return;
    try {
      setCouponLoading(true);
      setCouponError(null);
      const originalPrice = selectedCourseForPurchase.pricing?.price || 0;
      const res = await api.post('/payments/coupons/validate', {
        code: couponCode.trim(),
        amount: originalPrice,
      });
      setAppliedCoupon(res.data?.data);
    } catch (err: any) {
      setCouponError(err.response?.data?.message || 'Invalid or expired coupon.');
      setAppliedCoupon(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const handleProceedCheckout = async () => {
    if (!selectedCourseForPurchase) return;
    try {
      setCheckoutLoading(true);
      const orderRes = await api.post('/payments/courses/order', {
        courseId: selectedCourseForPurchase._id,
        couponCode: appliedCoupon?.couponCode || undefined,
      });

      const orderData = orderRes.data?.data;

      // If course is 100% discounted or free
      if (orderData.isFree) {
        setPurchaseSuccess({
          invoiceNumber: orderData.invoiceNumber,
          amount: 0,
          courseTitle: selectedCourseForPurchase.title,
        });
        await fetchEnrolledCourses();
        return;
      }

      // Check if sandbox / mock gateway is active
      const isMockOrder =
        orderData.isMock ||
        !orderData.keyId ||
        orderData.keyId.includes('mock') ||
        orderData.keyId.includes('placeholder');

      const rzpOptions = {
        key: orderData.keyId || 'rzp_test_mockKeyId123456789',
        amount: orderData.amountInPaise,
        currency: orderData.currency,
        name: 'LearnSpace LMS',
        description: `Enrollment for ${selectedCourseForPurchase.title}`,
        order_id: orderData.orderId,
        handler: async (response: any) => {
          try {
            const verifyRes = await api.post('/payments/courses/verify', {
              razorpay_order_id: response.razorpay_order_id || orderData.orderId,
              razorpay_payment_id: response.razorpay_payment_id || `pay_${Date.now()}`,
              razorpay_signature: response.razorpay_signature || 'mock_sig',
            });
            setPurchaseSuccess({
              invoiceNumber: verifyRes.data?.data?.invoiceNumber || orderData.invoiceNumber,
              amount: orderData.amount,
              courseTitle: selectedCourseForPurchase.title,
            });
            await fetchEnrolledCourses();
          } catch (vErr: any) {
            alert(vErr.response?.data?.message || 'Payment verification failed.');
          }
        },
      };

      // If standard window.Razorpay checkout available and live key is active
      if (!isMockOrder && typeof (window as any).Razorpay !== 'undefined') {
        const rzp = new (window as any).Razorpay(rzpOptions);
        rzp.open();
      } else {
        // Direct sandbox confirmation flow
        const verifyRes = await api.post('/payments/courses/verify', {
          razorpay_order_id: orderData.orderId,
          razorpay_payment_id: `pay_sandbox_${Date.now()}`,
          razorpay_signature: 'sandbox_payment_token',
        });
        setPurchaseSuccess({
          invoiceNumber: verifyRes.data?.data?.invoiceNumber || orderData.invoiceNumber,
          amount: orderData.amount,
          courseTitle: selectedCourseForPurchase.title,
        });
        await fetchEnrolledCourses();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to initiate course checkout.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  const filteredEnrolledCourses = courses.filter((enr) => {
    const course = enr.courseId;
    if (!course) return false;
    const matchesSearch =
      course.title.toLowerCase().includes(search.toLowerCase()) ||
      course.description?.toLowerCase().includes(search.toLowerCase());

    const progress = enr.completionPercentage || 0;
    if (filterTab === 'COMPLETED') return matchesSearch && progress >= 100;
    if (filterTab === 'IN_PROGRESS') return matchesSearch && progress < 100;
    return matchesSearch;
  });

  const filteredCatalog = catalog.filter((c) => {
    return (
      c.title?.toLowerCase().includes(search.toLowerCase()) ||
      c.description?.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {activeTab === 'ENROLLED' ? 'My Enrolled Courses' : 'Browse Course Catalog'}
          </h1>
          <p className="text-sm text-slate-500">
            {activeTab === 'ENROLLED'
              ? 'Access your course curriculum, video lectures, and study documents.'
              : 'Discover new specialized curriculums, masterclasses, and certifications.'}
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-white p-1 rounded-2xl border border-slate-200">
          <button
            onClick={() => setActiveTab('ENROLLED')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'ENROLLED'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            My Courses ({courses.length})
          </button>
          <button
            onClick={() => setActiveTab('CATALOG')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'CATALOG'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Course Catalog</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search courses by keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {activeTab === 'ENROLLED' && (
          <div className="flex items-center space-x-1.5 w-full sm:w-auto overflow-x-auto">
            {(['ALL', 'IN_PROGRESS', 'COMPLETED'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilterTab(tab)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  filterTab === tab
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                {tab.replace('_', ' ')}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : activeTab === 'ENROLLED' ? (
        /* Enrolled Courses Grid */
        filteredEnrolledCourses.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-md mx-auto">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-semibold text-slate-800">No Enrolled Courses Found</h3>
            <p className="text-xs text-slate-500 mt-1">
              Explore our Course Catalog to enroll in specialized tracks and certifications.
            </p>
            <button
              onClick={() => setActiveTab('CATALOG')}
              className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700"
            >
              Browse Catalog
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEnrolledCourses.map((enr) => {
              const course = enr.courseId;
              const progress = enr.completionPercentage || 0;
              return (
                <div
                  key={enr._id}
                  className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {course.level || 'Intermediate'}
                      </span>
                      {progress >= 100 && (
                        <span className="flex items-center space-x-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                          <Award className="w-3 h-3" />
                          <span>Completed</span>
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{course.description}</p>

                    {/* Progress Bar */}
                    <div className="mt-5 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                        <span>Progress</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            progress >= 100 ? 'bg-amber-500' : 'bg-indigo-600'
                          }`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-medium">Cohort Batch</span>
                    <NavLink
                      to={`/student/courses/${course._id}/learn`}
                      className="inline-flex items-center space-x-1 text-xs font-bold text-indigo-600 hover:text-indigo-700"
                    >
                      <span>Continue Class</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </NavLink>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* Catalog Courses Grid */
        filteredCatalog.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-md mx-auto">
            <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-semibold text-slate-800">No Catalog Courses Available</h3>
            <p className="text-xs text-slate-500 mt-1">Check back later for newly published tracks.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCatalog.map((course) => {
              const price = course.pricing?.isFree ? 'Free' : `₹${course.pricing?.price || 0}`;
              return (
                <div
                  key={course._id}
                  className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {course.level || 'All Levels'}
                      </span>
                      <span className="text-sm font-extrabold text-indigo-600 font-mono">
                        {price}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1.5 line-clamp-3">{course.description}</p>
                  </div>

                  <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                    {course.isEnrolled ? (
                      <NavLink
                        to={`/student/courses/${course._id}/learn`}
                        className="w-full py-2.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold text-center hover:bg-emerald-100 transition-colors"
                      >
                        Enrolled • Go to Classroom
                      </NavLink>
                    ) : (
                      <button
                        onClick={() => {
                          setSelectedCourseForPurchase(course);
                          setAppliedCoupon(null);
                          setCouponCode('');
                        }}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold text-center transition-colors shadow-xs"
                      >
                        Enroll Now • {price}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* Razorpay Checkout & Coupon Modal */}
      {selectedCourseForPurchase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-bold text-sm text-slate-900">Course Checkout</span>
              <button
                onClick={() => setSelectedCourseForPurchase(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Course Summary */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
              <h4 className="font-bold text-slate-900 text-base">{selectedCourseForPurchase.title}</h4>
              <p className="text-xs text-slate-500 line-clamp-2">
                {selectedCourseForPurchase.description}
              </p>
              <div className="pt-2 flex items-center justify-between text-xs text-slate-600">
                <span>Original Price</span>
                <span className="font-bold font-mono">
                  ₹{selectedCourseForPurchase.pricing?.price || 0}
                </span>
              </div>
            </div>

            {/* Coupon Code Input */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">Have a Discount Coupon?</label>
              <div className="flex items-center space-x-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Enter coupon code (e.g. APEXFLAT500)"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs uppercase font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={couponLoading || !couponCode.trim()}
                  className="px-4 py-2 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold disabled:opacity-50"
                >
                  {couponLoading ? 'Checking...' : 'Apply'}
                </button>
              </div>

              {couponError && <p className="text-xs text-red-600">{couponError}</p>}
              {appliedCoupon && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center justify-between">
                  <span>Coupon {appliedCoupon.couponCode} applied!</span>
                  <span className="font-bold">-₹{appliedCoupon.discountAmount}</span>
                </div>
              )}
            </div>

            {/* Price Breakdown */}
            <div className="space-y-2 pt-3 border-t border-slate-100 text-xs">
              <div className="flex items-center justify-between text-slate-500">
                <span>Subtotal</span>
                <span className="font-mono">₹{selectedCourseForPurchase.pricing?.price || 0}</span>
              </div>
              {appliedCoupon && (
                <div className="flex items-center justify-between text-emerald-600 font-semibold">
                  <span>Discount</span>
                  <span className="font-mono">-₹{appliedCoupon.discountAmount}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-slate-900 font-bold text-sm pt-2 border-t border-slate-100">
                <span>Total Payable</span>
                <span className="text-base text-indigo-600 font-mono">
                  ₹{appliedCoupon ? appliedCoupon.finalAmount : selectedCourseForPurchase.pricing?.price || 0}
                </span>
              </div>
            </div>

            {/* Pay Button */}
            <button
              onClick={handleProceedCheckout}
              disabled={checkoutLoading}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-2xl text-sm font-bold shadow-lg transition-transform active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {checkoutLoading
                  ? 'Processing Gateway...'
                  : `Pay with Razorpay (₹${
                      appliedCoupon
                        ? appliedCoupon.finalAmount
                        : selectedCourseForPurchase.pricing?.price || 0
                    })`}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Payment Success & Invoice Modal */}
      {purchaseSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-slate-100 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">Enrollment Confirmed!</h3>
            <p className="text-xs text-slate-500">
              You have successfully enrolled in <span className="font-bold">{purchaseSuccess.courseTitle}</span>.
            </p>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-600 space-y-1 text-left">
              <div className="flex items-center justify-between">
                <span>Invoice Number:</span>
                <span className="font-mono font-bold text-slate-800">{purchaseSuccess.invoiceNumber}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Amount Paid:</span>
                <span className="font-mono font-bold text-slate-800">₹{purchaseSuccess.amount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Payment Gateway:</span>
                <span className="font-semibold text-emerald-700">Razorpay Verified</span>
              </div>
            </div>

            <button
              onClick={() => {
                setPurchaseSuccess(null);
                setSelectedCourseForPurchase(null);
                setActiveTab('ENROLLED');
              }}
              className="w-full py-2.5 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold"
            >
              Go to Classroom
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
