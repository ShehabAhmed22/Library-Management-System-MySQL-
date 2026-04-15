import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import {
  PlayCircle,
  BookOpen,
  Users,
  Award,
  MessageCircle,
  Bell,
  Lock,
  Upload,
  TrendingUp,
  CreditCard,
  FileText,
  CheckCircle,
  Star,
  Clock,
  Shield,
  Video,
  Search,
  Edit,
  UserPlus,
  BarChart3,
} from "lucide-react";

function LMS() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const colors = theme.colors;

  const youtubeVideoId = "V3A1H6rT34Q";

  return (
    <div className="min-h-screen">
      {/* Hero Section with Video */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">{t("LMS")}</h1>
            <p className="text-xl md:text-2xl  mb-8 max-w-3xl mx-auto">
              {t("lms.hero.subtitle")}
            </p>
          </div>

          {/* Video Demo Section - Updated with YouTube Embed */}
          <div className="max-w-5xl mx-auto">
            <div
              className="relative rounded-2xl overflow-hidden shadow-2xl"
              style={{
                backgroundColor: colors.surface,
                border: `3px solid ${colors.border}`,
              }}
            >
              <div className="aspect-video">
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${youtubeVideoId}?rel=0&modestbranding=1`}
                  title="LMS Platform Demo"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
            <p className=" mt-4 text-sm text-center">
              {t("lms.video.duration")}
            </p>
          </div>
        </div>
      </section>

      {/* Features Sections with Images */}
      {/* 1. Authentication & User Management */}
      <section
        className="py-20 px-4"
        style={{ backgroundColor: colors.background }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Image */}
            <div className="order-2 md:order-1">
              <div
                className="rounded-2xl overflow-hidden shadow-xl"
                style={{
                  backgroundColor: colors.surface,
                  border: `2px solid ${colors.border}`,
                }}
              >
                <div className="aspect-video bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-8">
                  <div className="text-center text-white w-full">
                    <Lock className="w-32 h-32 mx-auto mb-6 opacity-80" />
                    <div className="flex gap-4 justify-center flex-wrap">
                      <div className="px-4 py-3 bg-white/20 rounded-lg backdrop-blur">
                        <UserPlus className="w-8 h-8 mx-auto mb-2" />
                        <p className="text-sm font-medium">Sign Up</p>
                      </div>
                      <div className="px-4 py-3 bg-white/20 rounded-lg backdrop-blur">
                        <Shield className="w-8 h-8 mx-auto mb-2" />
                        <p className="text-sm font-medium">Secure Login</p>
                      </div>
                      <div className="px-4 py-3 bg-white/20 rounded-lg backdrop-blur">
                        <Edit className="w-8 h-8 mx-auto mb-2" />
                        <p className="text-sm font-medium">Update Profile</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="order-1 md:order-2">
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4"
                style={{
                  backgroundColor: colors.primary + "20",
                  color: colors.primary,
                }}
              >
                <Lock size={20} />
                <span className="font-semibold">
                  {t("lms.sections.auth.badge")}
                </span>
              </div>
              <h2
                className="text-3xl md:text-5xl font-bold mb-6"
                style={{ color: colors.text }}
              >
                {t("lms.sections.auth.title")}
              </h2>
              <p
                className="text-lg md:text-xl mb-8 leading-relaxed"
                style={{ color: colors.textSecondary }}
              >
                {t("lms.sections.auth.description")}
              </p>
              <ul className="space-y-4">
                {[
                  t("lms.sections.auth.f1"),
                  t("lms.sections.auth.f2"),
                  t("lms.sections.auth.f3"),
                  t("lms.sections.auth.f4"),
                  t("lms.sections.auth.f5"),
                ].map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle
                      className="flex-shrink-0 mt-1"
                      size={24}
                      style={{ color: colors.success }}
                    />
                    <span className="text-lg" style={{ color: colors.text }}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Courses & Content Management */}
      <section
        className="py-20 px-4"
        style={{ backgroundColor: colors.surface }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div>
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4"
                style={{
                  backgroundColor: colors.secondary + "20",
                  color: colors.secondary,
                }}
              >
                <BookOpen size={20} />
                <span className="font-semibold">
                  {t("lms.sections.courses.badge")}
                </span>
              </div>
              <h2
                className="text-3xl md:text-5xl font-bold mb-6"
                style={{ color: colors.text }}
              >
                {t("lms.sections.courses.title")}
              </h2>
              <p
                className="text-lg md:text-xl mb-8 leading-relaxed"
                style={{ color: colors.textSecondary }}
              >
                {t("lms.sections.courses.description")}
              </p>
              <ul className="space-y-4">
                {[
                  t("lms.sections.courses.f1"),
                  t("lms.sections.courses.f2"),
                  t("lms.sections.courses.f3"),
                  t("lms.sections.courses.f4"),
                  t("lms.sections.courses.f5"),
                  t("lms.sections.courses.f6"),
                ].map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle
                      className="flex-shrink-0 mt-1"
                      size={24}
                      style={{ color: colors.success }}
                    />
                    <span className="text-lg" style={{ color: colors.text }}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Image */}
            <div>
              <div
                className="rounded-2xl overflow-hidden shadow-xl"
                style={{
                  backgroundColor: colors.background,
                  border: `2px solid ${colors.border}`,
                }}
              >
                <div className="aspect-video bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center p-8">
                  <div className="text-center text-white w-full">
                    <BookOpen className="w-32 h-32 mx-auto mb-6 opacity-80" />
                    <div className="grid grid-cols-3 gap-3">
                      <div className="px-3 py-3 bg-white/20 rounded-lg backdrop-blur">
                        <Edit className="w-6 h-6 mx-auto mb-1" />
                        <p className="text-xs font-medium">Create</p>
                      </div>
                      <div className="px-3 py-3 bg-white/20 rounded-lg backdrop-blur">
                        <Search className="w-6 h-6 mx-auto mb-1" />
                        <p className="text-xs font-medium">Search</p>
                      </div>
                      <div className="px-3 py-3 bg-white/20 rounded-lg backdrop-blur">
                        <Upload className="w-6 h-6 mx-auto mb-1" />
                        <p className="text-xs font-medium">Upload</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Videos & Sections */}
      <section
        className="py-20 px-4"
        style={{ backgroundColor: colors.background }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Image */}
            <div className="order-2 md:order-1">
              <div
                className="rounded-2xl overflow-hidden shadow-xl"
                style={{
                  backgroundColor: colors.surface,
                  border: `2px solid ${colors.border}`,
                }}
              >
                <div className="aspect-video bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center p-8">
                  <div className="text-center text-white w-full">
                    <PlayCircle className="w-32 h-32 mx-auto mb-6 opacity-80" />
                    <div className="flex gap-3 justify-center flex-wrap">
                      <div className="px-4 py-3 bg-white/20 rounded-lg backdrop-blur">
                        <Upload className="w-8 h-8 mx-auto mb-2" />
                        <p className="text-sm font-medium">Upload</p>
                      </div>
                      <div className="px-4 py-3 bg-white/20 rounded-lg backdrop-blur">
                        <Clock className="w-8 h-8 mx-auto mb-2" />
                        <p className="text-sm font-medium">Duration</p>
                      </div>
                      <div className="px-4 py-3 bg-white/20 rounded-lg backdrop-blur">
                        <Lock className="w-8 h-8 mx-auto mb-2" />
                        <p className="text-sm font-medium">Secure</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="order-1 md:order-2">
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4"
                style={{
                  backgroundColor: colors.error + "20",
                  color: colors.error,
                }}
              >
                <PlayCircle size={20} />
                <span className="font-semibold">
                  {t("lms.sections.videos.badge")}
                </span>
              </div>
              <h2
                className="text-3xl md:text-5xl font-bold mb-6"
                style={{ color: colors.text }}
              >
                {t("lms.sections.videos.title")}
              </h2>
              <p
                className="text-lg md:text-xl mb-8 leading-relaxed"
                style={{ color: colors.textSecondary }}
              >
                {t("lms.sections.videos.description")}
              </p>
              <ul className="space-y-4">
                {[
                  t("lms.sections.videos.f1"),
                  t("lms.sections.videos.f2"),
                  t("lms.sections.videos.f3"),
                  t("lms.sections.videos.f4"),
                  t("lms.sections.videos.f5"),
                ].map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle
                      className="flex-shrink-0 mt-1"
                      size={24}
                      style={{ color: colors.success }}
                    />
                    <span className="text-lg" style={{ color: colors.text }}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Quizzes & Exams */}
      <section
        className="py-20 px-4"
        style={{ backgroundColor: colors.surface }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div>
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4"
                style={{
                  backgroundColor: colors.warning + "20",
                  color: colors.warning,
                }}
              >
                <FileText size={20} />
                <span className="font-semibold">
                  {t("lms.sections.quizzes.badge")}
                </span>
              </div>
              <h2
                className="text-3xl md:text-5xl font-bold mb-6"
                style={{ color: colors.text }}
              >
                {t("lms.sections.quizzes.title")}
              </h2>
              <p
                className="text-lg md:text-xl mb-8 leading-relaxed"
                style={{ color: colors.textSecondary }}
              >
                {t("lms.sections.quizzes.description")}
              </p>
              <ul className="space-y-4">
                {[
                  t("lms.sections.quizzes.f1"),
                  t("lms.sections.quizzes.f2"),
                  t("lms.sections.quizzes.f3"),
                  t("lms.sections.quizzes.f4"),
                  t("lms.sections.quizzes.f5"),
                ].map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle
                      className="flex-shrink-0 mt-1"
                      size={24}
                      style={{ color: colors.success }}
                    />
                    <span className="text-lg" style={{ color: colors.text }}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Image */}
            <div>
              <div
                className="rounded-2xl overflow-hidden shadow-xl"
                style={{
                  backgroundColor: colors.background,
                  border: `2px solid ${colors.border}`,
                }}
              >
                <div className="aspect-video bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center p-8">
                  <div className="text-center text-white w-full">
                    <FileText className="w-32 h-32 mx-auto mb-6 opacity-80" />
                    <div className="space-y-3">
                      <div className="px-4 py-2 bg-white/20 rounded-lg backdrop-blur">
                        <p className="text-sm font-semibold">
                          Multiple Choice Questions
                        </p>
                      </div>
                      <div className="px-4 py-2 bg-white/20 rounded-lg backdrop-blur">
                        <Clock className="w-6 h-6 inline mr-2" />
                        <span className="text-sm font-medium">Timed Exams</span>
                      </div>
                      <div className="px-4 py-2 bg-white/20 rounded-lg backdrop-blur">
                        <Award className="w-6 h-6 inline mr-2" />
                        <span className="text-sm font-medium">
                          Auto Grading
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Enrollment & Progress */}
      <section
        className="py-20 px-4"
        style={{ backgroundColor: colors.background }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Image */}
            <div className="order-2 md:order-1">
              <div
                className="rounded-2xl overflow-hidden shadow-xl"
                style={{
                  backgroundColor: colors.surface,
                  border: `2px solid ${colors.border}`,
                }}
              >
                <div className="aspect-video bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center p-8">
                  <div className="text-center text-white w-full">
                    <Users className="w-32 h-32 mx-auto mb-6 opacity-80" />
                    <div className="grid grid-cols-2 gap-3">
                      <div className="px-3 py-3 bg-white/20 rounded-lg backdrop-blur">
                        <TrendingUp className="w-8 h-8 mx-auto mb-2" />
                        <p className="text-sm font-medium">Track Progress</p>
                      </div>
                      <div className="px-3 py-3 bg-white/20 rounded-lg backdrop-blur">
                        <Award className="w-8 h-8 mx-auto mb-2" />
                        <p className="text-sm font-medium">Certificates</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="order-1 md:order-2">
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4"
                style={{
                  backgroundColor: colors.info + "20",
                  color: colors.info,
                }}
              >
                <Users size={20} />
                <span className="font-semibold">
                  {t("lms.sections.enrollment.badge")}
                </span>
              </div>
              <h2
                className="text-3xl md:text-5xl font-bold mb-6"
                style={{ color: colors.text }}
              >
                {t("lms.sections.enrollment.title")}
              </h2>
              <p
                className="text-lg md:text-xl mb-8 leading-relaxed"
                style={{ color: colors.textSecondary }}
              >
                {t("lms.sections.enrollment.description")}
              </p>
              <ul className="space-y-4">
                {[
                  t("lms.sections.enrollment.f1"),
                  t("lms.sections.enrollment.f2"),
                  t("lms.sections.enrollment.f3"),
                  t("lms.sections.enrollment.f4"),
                  t("lms.sections.enrollment.f5"),
                ].map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle
                      className="flex-shrink-0 mt-1"
                      size={24}
                      style={{ color: colors.success }}
                    />
                    <span className="text-lg" style={{ color: colors.text }}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Payments */}
      <section
        className="py-20 px-4"
        style={{ backgroundColor: colors.surface }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div>
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4"
                style={{
                  backgroundColor: colors.success + "20",
                  color: colors.success,
                }}
              >
                <CreditCard size={20} />
                <span className="font-semibold">
                  {t("lms.sections.payments.badge")}
                </span>
              </div>
              <h2
                className="text-3xl md:text-5xl font-bold mb-6"
                style={{ color: colors.text }}
              >
                {t("lms.sections.payments.title")}
              </h2>
              <p
                className="text-lg md:text-xl mb-8 leading-relaxed"
                style={{ color: colors.textSecondary }}
              >
                {t("lms.sections.payments.description")}
              </p>
              <ul className="space-y-4">
                {[
                  t("lms.sections.payments.f1"),
                  t("lms.sections.payments.f2"),
                  t("lms.sections.payments.f3"),
                  t("lms.sections.payments.f4"),
                ].map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle
                      className="flex-shrink-0 mt-1"
                      size={24}
                      style={{ color: colors.success }}
                    />
                    <span className="text-lg" style={{ color: colors.text }}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Image */}
            <div>
              <div
                className="rounded-2xl overflow-hidden shadow-xl"
                style={{
                  backgroundColor: colors.background,
                  border: `2px solid ${colors.border}`,
                }}
              >
                <div className="aspect-video bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center p-8">
                  <div className="text-center text-white w-full">
                    <CreditCard className="w-32 h-32 mx-auto mb-6 opacity-80" />
                    <div className="space-y-3">
                      <div className="px-4 py-2 bg-white/20 rounded-lg backdrop-blur">
                        <Shield className="w-6 h-6 inline mr-2" />
                        <span className="text-sm font-medium">
                          Secure Payments
                        </span>
                      </div>
                      <div className="px-4 py-2 bg-white/20 rounded-lg backdrop-blur">
                        <BarChart3 className="w-6 h-6 inline mr-2" />
                        <span className="text-sm font-medium">
                          Transaction History
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Social Features */}
      <section
        className="py-20 px-4"
        style={{ backgroundColor: colors.background }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Image */}
            <div className="order-2 md:order-1">
              <div
                className="rounded-2xl overflow-hidden shadow-xl"
                style={{
                  backgroundColor: colors.surface,
                  border: `2px solid ${colors.border}`,
                }}
              >
                <div className="aspect-video bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center p-8">
                  <div className="text-center text-white w-full">
                    <MessageCircle className="w-32 h-32 mx-auto mb-6 opacity-80" />
                    <div className="grid grid-cols-3 gap-2">
                      <div className="px-2 py-2 bg-white/20 rounded-lg backdrop-blur text-xs font-medium">
                        Posts
                      </div>
                      <div className="px-2 py-2 bg-white/20 rounded-lg backdrop-blur text-xs font-medium">
                        Comments
                      </div>
                      <div className="px-2 py-2 bg-white/20 rounded-lg backdrop-blur text-xs font-medium">
                        Likes
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="order-1 md:order-2">
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4"
                style={{
                  backgroundColor: colors.secondary + "30",
                  color: colors.secondary,
                }}
              >
                <MessageCircle size={20} />
                <span className="font-semibold">
                  {t("lms.sections.social.badge")}
                </span>
              </div>
              <h2
                className="text-3xl md:text-5xl font-bold mb-6"
                style={{ color: colors.text }}
              >
                {t("lms.sections.social.title")}
              </h2>
              <p
                className="text-lg md:text-xl mb-8 leading-relaxed"
                style={{ color: colors.textSecondary }}
              >
                {t("lms.sections.social.description")}
              </p>
              <ul className="space-y-4">
                {[
                  t("lms.sections.social.f1"),
                  t("lms.sections.social.f2"),
                  t("lms.sections.social.f3"),
                  t("lms.sections.social.f4"),
                  t("lms.sections.social.f5"),
                ].map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle
                      className="flex-shrink-0 mt-1"
                      size={24}
                      style={{ color: colors.success }}
                    />
                    <span className="text-lg" style={{ color: colors.text }}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Notifications */}
      <section
        className="py-20 px-4"
        style={{ backgroundColor: colors.surface }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div>
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4"
                style={{
                  backgroundColor: colors.primary + "20",
                  color: colors.primary,
                }}
              >
                <Bell size={20} />
                <span className="font-semibold">
                  {t("lms.sections.notifications.badge")}
                </span>
              </div>
              <h2
                className="text-3xl md:text-5xl font-bold mb-6"
                style={{ color: colors.text }}
              >
                {t("lms.sections.notifications.title")}
              </h2>
              <p
                className="text-lg md:text-xl mb-8 leading-relaxed"
                style={{ color: colors.textSecondary }}
              >
                {t("lms.sections.notifications.description")}
              </p>
              <ul className="space-y-4">
                {[
                  t("lms.sections.notifications.f1"),
                  t("lms.sections.notifications.f2"),
                  t("lms.sections.notifications.f3"),
                  t("lms.sections.notifications.f4"),
                  t("lms.sections.notifications.f5"),
                ].map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle
                      className="flex-shrink-0 mt-1"
                      size={24}
                      style={{ color: colors.success }}
                    />
                    <span className="text-lg" style={{ color: colors.text }}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Image */}
            <div>
              <div
                className="rounded-2xl overflow-hidden shadow-xl"
                style={{
                  backgroundColor: colors.background,
                  border: `2px solid ${colors.border}`,
                }}
              >
                <div className="aspect-video bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center p-8">
                  <div className="text-center text-white w-full">
                    <Bell className="w-32 h-32 mx-auto mb-6 opacity-80 animate-pulse" />
                    <div className="space-y-2">
                      <div className="px-3 py-2 bg-white/20 rounded-lg backdrop-blur text-sm font-medium">
                        🔔 New comment on your post
                      </div>
                      <div className="px-3 py-2 bg-white/20 rounded-lg backdrop-blur text-sm font-medium">
                        ❤️ Someone liked your comment
                      </div>
                      <div className="px-3 py-2 bg-white/20 rounded-lg backdrop-blur text-sm font-medium">
                        👥 New follower
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Analytics & Progress */}
      <section
        className="py-20 px-4"
        style={{ backgroundColor: colors.background }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Image */}
            <div className="order-2 md:order-1">
              <div
                className="rounded-2xl overflow-hidden shadow-xl"
                style={{
                  backgroundColor: colors.surface,
                  border: `2px solid ${colors.border}`,
                }}
              >
                <div className="aspect-video bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center p-8">
                  <div className="text-center text-white w-full">
                    <TrendingUp className="w-32 h-32 mx-auto mb-6 opacity-80" />
                    <div className="grid grid-cols-2 gap-3">
                      <div className="px-3 py-3 bg-white/20 rounded-lg backdrop-blur">
                        <BarChart3 className="w-8 h-8 mx-auto mb-2" />
                        <p className="text-sm font-medium">Dashboard</p>
                      </div>
                      <div className="px-3 py-3 bg-white/20 rounded-lg backdrop-blur">
                        <TrendingUp className="w-8 h-8 mx-auto mb-2" />
                        <p className="text-sm font-medium">Progress</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="order-1 md:order-2">
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4"
                style={{
                  backgroundColor: colors.secondary + "20",
                  color: colors.secondary,
                }}
              >
                <TrendingUp size={20} />
                <span className="font-semibold">
                  {t("lms.sections.analytics.badge")}
                </span>
              </div>
              <h2
                className="text-3xl md:text-5xl font-bold mb-6"
                style={{ color: colors.text }}
              >
                {t("lms.sections.analytics.title")}
              </h2>
              <p
                className="text-lg md:text-xl mb-8 leading-relaxed"
                style={{ color: colors.textSecondary }}
              >
                {t("lms.sections.analytics.description")}
              </p>
              <ul className="space-y-4">
                {[
                  t("lms.sections.analytics.f1"),
                  t("lms.sections.analytics.f2"),
                  t("lms.sections.analytics.f3"),
                  t("lms.sections.analytics.f4"),
                  t("lms.sections.analytics.f5"),
                ].map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle
                      className="flex-shrink-0 mt-1"
                      size={24}
                      style={{ color: colors.success }}
                    />
                    <span className="text-lg" style={{ color: colors.text }}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="py-12 px-4"
        style={{
          backgroundColor: colors.background,
          borderTop: `1px solid ${colors.border}`,
        }}
      >
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-lg mb-4" style={{ color: colors.textSecondary }}>
            {t("lms.footer.built")}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default LMS;
