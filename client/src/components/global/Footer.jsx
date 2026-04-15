import {
  Github,
  Linkedin,
  Mail,
  Phone,
  MessageCircle,
  Heart,
  Code,
  Coffee,
} from "lucide-react";

// LOGO
import Logo from "../../assets/logo.jpeg";

// Context
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";

function Footer({ isSidebarOpen = null }) {
  const { theme } = useTheme();
  const { t, isRTL } = useLanguage();
  const colors = theme.colors;

  // Determine if we should apply sidebar margins
  const hasSidebar = isSidebarOpen !== null;

  const developers = [
    // {
    //   name: t("footer.developers.firstName"),
    //   phone: "01098893166",
    //   whatsapp: "01098893166",
    //   role: t("footer.developers.role"),
    // },
    {
      name: t("footer.developers.lastName"),
      phone: "01061686645",
      whatsapp: "01061686645",
      role: t("footer.developers.role"),
    },
  ];

  const socialLinks = [
    { icon: Github, label: "GitHub", url: "#" },
    { icon: Linkedin, label: "LinkedIn", url: "#" },
    { icon: Mail, label: "Email", url: "mailto:contact@library.com" },
  ];

  return (
    <footer
      className="relative overflow-hidden transition-all duration-300 ease-in-out"
      style={{
        backgroundColor: colors.surface,
        borderTop: `2px solid ${colors.border}`,
        // Only apply sidebar margins if hasSidebar is true
        ...(hasSidebar && {
          marginLeft: isRTL ? 0 : isSidebarOpen ? "16rem" : "5rem",
          marginRight: isRTL ? (isSidebarOpen ? "16rem" : "5rem") : 0,
        }),
      }}
    >
      {/* Decorative Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-10"
          style={{ backgroundColor: colors.primary }}
        ></div>
        <div
          className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full opacity-10"
          style={{ backgroundColor: colors.secondary }}
        ></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 py-16">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          {/* About Section */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div
                className="p-2 rounded-lg overflow-hidden"
                style={{ backgroundColor: colors.primary + "20" }}
              >
                <img
                  src={Logo}
                  alt="Al Rayyan Logo"
                  className="w-6 h-6 object-cover"
                />
              </div>
              <h3 className="text-2xl font-bold" style={{ color: colors.text }}>
                {t("Al Rayyan")}
              </h3>
            </div>
            <p
              className="text-sm leading-relaxed mb-4"
              style={{ color: colors.textSecondary }}
            >
              {t("footer.about.description")}
            </p>
            <div className="flex items-center gap-2 text-sm">
              <span style={{ color: colors.textMuted }}>
                {t("footer.about.madeWith")}
              </span>
              <Heart
                size={16}
                className="fill-current"
                style={{ color: colors.error }}
              />
              <span style={{ color: colors.textMuted }}>
                {t("footer.about.and")}
              </span>
              <Coffee size={16} style={{ color: colors.warning }} />
            </div>
          </div>

          {/* Developers Section */}
          <div>
            <h3
              className="text-lg font-bold mb-4 flex items-center gap-2"
              style={{ color: colors.text }}
            >
              <Code size={20} style={{ color: colors.primary }} />
              {t("footer.developers.title")}
            </h3>
            <div className="space-y-4">
              {developers.map((dev, index) => (
                <div
                  key={index}
                  className="p-3 rounded-lg transition-all hover:scale-105"
                  style={{
                    backgroundColor: colors.background,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <p
                    className="font-semibold text-sm mb-1"
                    style={{ color: colors.text }}
                  >
                    {dev.name}
                  </p>
                  <p
                    className="text-xs mb-2"
                    style={{ color: colors.textMuted }}
                  >
                    {dev.role}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`tel:${dev.phone}`}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors"
                      style={{
                        backgroundColor: colors.info + "20",
                        color: colors.info,
                      }}
                    >
                      <Phone size={12} />
                      {dev.phone}
                    </a>
                    <a
                      href={`https://wa.me/2${dev.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors hover:scale-105"
                      style={{
                        backgroundColor: colors.success + "20",
                        color: colors.success,
                      }}
                    >
                      <MessageCircle size={12} />
                      {t("footer.developers.whatsapp")}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Connect Section */}
          <div>
            <h3
              className="text-lg font-bold mb-4 flex items-center gap-2"
              style={{ color: colors.text }}
            >
              {t("footer.connect.title")}
            </h3>
            <div className="flex gap-3 mb-6">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-lg transition-all hover:scale-110"
                  style={{
                    backgroundColor: colors.primary + "20",
                    color: colors.primary,
                  }}
                  title={social.label}
                >
                  <social.icon size={20} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t" style={{ borderColor: colors.border }}>
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <p className="text-sm" style={{ color: colors.textSecondary }}>
                © {new Date().getFullYear()} {t("footer.bottom.copyright")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
