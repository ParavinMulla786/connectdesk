
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  MessageSquare,
  Users,
  Zap,
  ShieldCheck,
  BarChart3,
  CheckCircle2,
  Menu,
  X,
  Headphones,
  Globe,
  UserCheck,
  Send,
  Settings,
  MessageCircle,
  ChevronDown,
  Sparkles,
  LayoutDashboard,
  Inbox,
  UserRound,
  Code2,
  LockKeyhole,
} from "lucide-react";

import "./Landing.css";
import ChatWidget from "../../components/widget/ChatWidget";

const WORKSPACE_ID = "6b37c701d935ea23f69aa772";

const features = [
  {
    icon: MessageSquare,
    title: "Real-time messaging",
    description:
      "Connect with customers through live conversations powered by real-time communication.",
  },
  {
    icon: Inbox,
    title: "Unified team inbox",
    description:
      "Bring customer conversations into one organized inbox for your support team.",
  },
  {
    icon: UserCheck,
    title: "Agent assignment",
    description:
      "Organize support responsibilities and assign conversations to the right agents.",
  },
  {
    icon: Users,
    title: "Customer management",
    description:
      "Access customer information and review previous conversations from one place.",
  },
  {
    icon: Globe,
    title: "Website chat integration",
    description:
      "Connect your website with a customer-facing chat widget and manage allowed domains.",
  },
  {
    icon: ShieldCheck,
    title: "Workspace-based access",
    description:
      "Keep workspace operations and customer conversations separated by workspace.",
  },
];

const workflowSteps = [
  {
    number: "01",
    icon: LayoutDashboard,
    title: "Create your workspace",
    description:
      "Register your account and set up your customer support workspace.",
  },
  {
    number: "02",
    icon: Users,
    title: "Set up your team",
    description:
      "Add support agents and organize your team's responsibilities.",
  },
  {
    number: "03",
    icon: Code2,
    title: "Connect your website",
    description:
      "Configure the chat widget and permitted website domains.",
  },
  {
    number: "04",
    icon: Headphones,
    title: "Support your customers",
    description:
      "Receive messages, reply from your inbox, and manage conversations.",
  },
];

const adminSteps = [
  {
    title: "Create your workspace",
    description: "Register and configure your support workspace.",
  },
  {
    title: "Manage your support team",
    description: "Organize agents and their responsibilities.",
  },
  {
    title: "Configure website chat",
    description: "Set up your widget and allowed website domains.",
  },
  {
    title: "Manage the shared inbox",
    description: "View, assign, and respond to customer conversations.",
  },
  {
    title: "Track customer activity",
    description: "Review customer details and conversation statuses.",
  },
];

const customerSteps = [
  {
    number: "01",
    title: "Open the website chat",
    description: "Click the ConnectDesk chat button on the website.",
  },
  {
    number: "02",
    title: "Introduce yourself",
    description: "Enter your name and email address.",
  },
  {
    number: "03",
    title: "Send your message",
    description: "Describe your question or support requirement.",
  },
  {
    number: "04",
    title: "Chat with the team",
    description: "Receive replies and continue your conversation.",
  },
];

const faqs = [
  {
    question: "What is ConnectDesk?",
    answer:
      "ConnectDesk is a customer support platform that helps businesses manage customer conversations through a shared team inbox and website chat widget.",
  },
  {
    question: "Who can use ConnectDesk?",
    answer:
      "Business owners, workspace administrators, and customer support agents can use ConnectDesk to organize customer communication.",
  },
  {
    question: "How can customers contact my team?",
    answer:
      "Customers can open the chat widget installed on your website, enter their details, and send a message to your support team.",
  },
  {
    question: "Can multiple agents manage conversations?",
    answer:
      "Yes. The shared inbox and agent management features help teams organize and assign customer conversations.",
  },
  {
    question: "Does ConnectDesk support real-time messaging?",
    answer:
      "Yes. ConnectDesk uses Socket.IO for real-time communication between the customer-facing widget and the support workspace.",
  },
  {
    question: "Can I try the customer chat experience?",
    answer:
      "Yes. Open the Live Demo page to explore the customer-facing chat widget.",
  },
];

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="section-heading">
      <span className="section-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState(0);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="landing-page">
      {/* NAVIGATION */}
      <header className="landing-header">
        <div className="header-inner">
          <Link to="/" className="landing-brand" onClick={closeMenu}>
            <span className="brand-icon">
              <MessageSquare size={21} />
            </span>
            <span>
              Connect<span className="brand-highlight">Desk</span>
            </span>
          </Link>

          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>

          <nav
            id="main-navigation"
            className={`landing-nav ${menuOpen ? "open" : ""}`}
          >
            <a href="#features" onClick={closeMenu}>
              Features
            </a>

            <a href="#how-it-works" onClick={closeMenu}>
              How it works
            </a>

            <a href="#customer-guide" onClick={closeMenu}>
              For customers
            </a>

            <a href="#faq" onClick={closeMenu}>
              FAQ
            </a>

            <Link to="/widget-preview" onClick={closeMenu}>
              Live Demo
            </Link>

            <Link
              to="/login"
              className="nav-signin"
              onClick={closeMenu}
            >
              Sign In
            </Link>

            <Link
              to="/register"
              className="nav-cta"
              onClick={closeMenu}
            >
              Get Started <ArrowRight size={16} />
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="landing-hero">
          <div className="hero-content">
            <div className="hero-label">
              <span className="status-dot" />
              CUSTOMER SUPPORT, REIMAGINED
            </div>

            <h1>
              Every conversation matters.
              <span> Make every connection count.</span>
            </h1>

            <p>
              Bring customer messages, support agents, and team
              conversations together in one connected workspace.
              Manage customer support without the chaos.
            </p>

            <div className="hero-actions">
              <Link to="/register" className="primary-button">
                Create Your Workspace
                <ArrowRight size={18} />
              </Link>

              <Link to="/widget-preview" className="secondary-button">
                <MessageCircle size={17} />
                Try Live Chat
              </Link>
            </div>

            <div className="hero-trust">
              <CheckCircle2 size={17} />
              Real-time messaging
              <span>·</span>
              Team collaboration
              <span>·</span>
              Customer management
            </div>

            <div className="hero-mini-features">
              <div>
                <span className="mini-feature-icon">
                  <Zap size={17} />
                </span>
                <span>Real-time communication</span>
              </div>

              <div>
                <span className="mini-feature-icon">
                  <LockKeyhole size={17} />
                </span>
                <span>Workspace-based access</span>
              </div>
            </div>
          </div>

          {/* PRODUCT DASHBOARD PREVIEW */}
          <div className="hero-visual">
            <div className="hero-glow" />

            <div className="dashboard-preview">
              <div className="preview-topbar">
                <div className="preview-brand">
                  <span className="brand-icon">
                    <MessageSquare size={15} />
                  </span>
                  ConnectDesk
                </div>

                <span className="preview-online">
                  <span />
                  Product preview
                </span>
              </div>

              <div className="preview-body">
                <aside className="preview-sidebar">
                  <div className="preview-side-title">
                    WORKSPACE
                  </div>

                  <div className="preview-side-active">
                    <LayoutDashboard size={14} />
                    Overview
                  </div>

                  <div className="preview-side-item">
                    <Inbox size={14} />
                    Inbox
                  </div>

                  <div className="preview-side-item">
                    <Users size={14} />
                    Customers
                  </div>

                  <div className="preview-side-item">
                    <UserRound size={14} />
                    Agents
                  </div>

                  <div className="preview-side-bottom">
                    <Settings size={14} />
                    Settings
                  </div>
                </aside>

                <div className="preview-main">
                  <div className="preview-heading">
                    <div>
                      <small>WORKSPACE OVERVIEW</small>
                      <h3>Welcome back!</h3>
                    </div>

                    <span className="preview-avatar">A</span>
                  </div>

                  <div className="preview-stats">
                    <div className="preview-stat-card">
                      <span className="stat-icon blue">
                        <MessageSquare size={16} />
                      </span>

                      <small>Open conversations</small>
                      <strong>24</strong>
                      <span>Sample data</span>
                    </div>

                    <div className="preview-stat-card">
                      <span className="stat-icon purple">
                        <Users size={16} />
                      </span>

                      <small>Total customers</small>
                      <strong>186</strong>
                      <span>Sample data</span>
                    </div>
                  </div>

                  <div className="preview-chat">
                    <div className="preview-chat-title">
                      <span>Recent conversation</span>
                      <span className="chat-live">● SAMPLE</span>
                    </div>

                    <div className="preview-chat-person">
                      <span className="chat-person-avatar">J</span>
                      <span>
                        <strong>Sample customer</strong>
                        <small>Conversation preview</small>
                      </span>
                    </div>

                    <div className="chat-message customer-message">
                      Hi! I need some help with my order.
                    </div>

                    <div className="chat-message agent-message">
                      Hello! I'd be happy to help you.
                    </div>

                    <div className="chat-message customer-message">
                      Thank you for your support!
                    </div>

                    <div className="preview-chat-input">
                      Reply to customer...
                      <Send size={14} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="floating-note">
              <span className="floating-check">
                <CheckCircle2 size={19} />
              </span>

              <span>
                <strong>One connected inbox</strong>
                <small>Customer support in one place</small>
              </span>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section className="landing-features" id="features">
          <SectionHeading
            eyebrow="BUILT FOR SUPPORT TEAMS"
            title="Everything your team needs to stay connected"
            description="Simple, focused tools to manage conversations, customers, and support agents."
          />

          <div className="feature-grid">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article className="feature-card" key={feature.title}>
                  <div className="feature-icon">
                    <Icon size={23} />
                  </div>

                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>

                  <span className="feature-arrow">
                    <ArrowRight size={17} />
                  </span>
                </article>
              );
            })}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="landing-how" id="how-it-works">
          <SectionHeading
            eyebrow="GET STARTED IN FOUR STEPS"
            title="From first message to customer support"
            description="A simple workflow to get your team connected and ready to help."
          />

          <div className="workflow-grid">
            {workflowSteps.map((step) => {
              const Icon = step.icon;

              return (
                <article className="workflow-card" key={step.number}>
                  <div className="workflow-top">
                    <span className="workflow-number">
                      {step.number}
                    </span>

                    <span className="workflow-icon">
                      <Icon size={22} />
                    </span>
                  </div>

                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* ADMIN GUIDE */}
        <section className="landing-guide" id="admin-guide">
          <div className="guide-layout">
            <div className="guide-content">
              <span className="section-eyebrow">
                FOR WORKSPACE ADMINS
              </span>

              <h2>
                Take control of your customer support workspace.
              </h2>

              <p>
                Manage your support team, configure your website
                chat, organize conversations, and keep track of
                customer activity from one dashboard.
              </p>

              <div className="guide-list">
                {adminSteps.map((step, index) => (
                  <div className="guide-step" key={step.title}>
                    <span className="guide-step-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div>
                      <h4>{step.title}</h4>
                      <p>{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Link to="/register" className="primary-button">
                Create Your Workspace
                <ArrowRight size={18} />
              </Link>
            </div>

            {/* ADMIN DASHBOARD VISUAL */}
            <div className="guide-visual admin-visual">
              <div className="guide-window">
                <div className="guide-window-header">
                  <span className="guide-window-dots">
                    <i />
                    <i />
                    <i />
                  </span>

                  <span>ConnectDesk Workspace</span>
                </div>

                <div className="guide-window-body">
                  <div className="guide-welcome">
                    <span className="guide-welcome-icon">
                      <LayoutDashboard size={23} />
                    </span>

                    <div>
                      <small>ADMIN DASHBOARD</small>
                      <h3>Your workspace</h3>
                    </div>
                  </div>

                  <div className="guide-menu-item active">
                    <LayoutDashboard size={17} />
                    Dashboard
                  </div>

                  <div className="guide-menu-item">
                    <Inbox size={17} />
                    Conversations
                  </div>

                  <div className="guide-menu-item">
                    <Users size={17} />
                    Customers
                  </div>

                  <div className="guide-menu-item">
                    <UserRound size={17} />
                    Support agents
                  </div>

                  <div className="guide-menu-item">
                    <Settings size={17} />
                    Workspace settings
                  </div>

                  <div className="guide-security-note">
                    <ShieldCheck size={19} />

                    <span>
                      <strong>Organized workspace</strong>
                      <small>Manage your support operations</small>
                    </span>
                  </div>
                </div>
              </div>

              <div className="guide-floating-card">
                <Sparkles size={18} />
                <span>One connected support team</span>
              </div>
            </div>
          </div>
        </section>

        {/* CUSTOMER GUIDE */}
        <section className="customer-guide" id="customer-guide">
          <div className="customer-guide-layout">
            {/* CUSTOMER CHAT PREVIEW */}
            <div className="customer-visual">
              <div className="customer-chat-window">
                <div className="customer-chat-header">
                  <div className="customer-chat-brand">
                    <span className="customer-brand-icon">
                      <Headphones size={20} />
                    </span>

                    <span>
                      <strong>Customer Support</strong>
                      <small>
                        <i />
                        Here to help you
                      </small>
                    </span>
                  </div>

                  <span className="customer-chat-menu">•••</span>
                </div>

                <div className="customer-chat-body">
                  <div className="chat-date">SAMPLE CONVERSATION</div>

                  <div className="support-welcome">
                    Hello! Welcome to our support.
                    <br />
                    How can we help you today?
                  </div>

                  <div className="customer-chat-bubble">
                    Hi! I have a question about my order.
                    <small>10:42 AM</small>
                  </div>

                  <div className="support-chat-bubble">
                    Hello! Thanks for reaching out. I'd be happy to help.
                    <small>10:43 AM</small>
                  </div>

                  <div className="customer-chat-bubble">
                    Thank you!
                    <small>10:44 AM</small>
                  </div>
                </div>

                <div className="customer-chat-input">
                  <span>Write your message...</span>

                  <span className="customer-send">
                    <Send size={16} />
                  </span>
                </div>
              </div>
            </div>

            <div className="customer-guide-content">
              <span className="section-eyebrow">
                FOR YOUR CUSTOMERS
              </span>

              <h2>
                A simpler way for customers to reach your team.
              </h2>

              <p>
                Your customers can contact your support team
                directly from your website. No complicated process
                or separate communication channel is needed.
              </p>

              <div className="customer-steps">
                {customerSteps.map((step) => (
                  <div className="customer-step" key={step.number}>
                    <span>{step.number}</span>

                    <div>
                      <h4>{step.title}</h4>
                      <p>{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Link to="/widget-preview" className="secondary-button">
                Try Customer Chat
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="landing-faq" id="faq">
          <SectionHeading
            eyebrow="FREQUENTLY ASKED QUESTIONS"
            title="Everything you need to know"
            description="Some helpful answers about the ConnectDesk platform."
          />

          <div className="faq-list">
            {faqs.map((faq, index) => (
              <article
                className={`faq-item ${
                  activeFaq === index ? "active" : ""
                }`}
                key={faq.question}
              >
                <button
                  type="button"
                  className="faq-question"
                  onClick={() =>
                    setActiveFaq((current) =>
                      current === index ? -1 : index
                    )
                  }
                  aria-expanded={activeFaq === index}
                >
                  <span>{faq.question}</span>

                  <ChevronDown size={20} />
                </button>

                {activeFaq === index && (
                  <div className="faq-answer">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* FINAL CALL TO ACTION */}
        <section className="landing-cta">
          <div className="cta-decoration cta-decoration-one" />
          <div className="cta-decoration cta-decoration-two" />

          <span className="cta-eyebrow">
            <Sparkles size={15} />
            YOUR SUPPORT WORKSPACE STARTS HERE
          </span>

          <h2>
            Better support starts with
            <span> better conversations.</span>
          </h2>

          <p>
            Bring your customers and support team together
            with ConnectDesk.
          </p>

          <div className="cta-actions">
            <Link to="/register" className="cta-button">
              Create Your Workspace
              <ArrowRight size={18} />
            </Link>

            <Link to="/widget-preview" className="cta-secondary">
              Explore Live Chat
            </Link>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="footer-main">
          <div className="footer-brand-column">
            <Link to="/" className="landing-brand">
              <span className="brand-icon">
                <MessageSquare size={20} />
              </span>

              <span>
                Connect<span className="brand-highlight">Desk</span>
              </span>
            </Link>

            <p>
              Customer conversations, team collaboration,
              and support management in one connected workspace.
            </p>
          </div>

          <div className="footer-column">
            <h4>Platform</h4>
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <Link to="/widget-preview">Live demo</Link>
          </div>

          <div className="footer-column">
            <h4>Get started</h4>
            <Link to="/register">Create workspace</Link>
            <Link to="/login">Sign in</Link>
            <a href="#admin-guide">Admin guide</a>
            <a href="#customer-guide">Customer guide</a>
          </div>

          <div className="footer-column">
            <h4>Support</h4>
            <a href="#faq">FAQs</a>
            <a href="#customer-guide">Customer experience</a>
            <Link to="/widget-preview">Try the widget</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} ConnectDesk. All rights reserved.
          </span>

          <span>
            Built for better customer conversations.
          </span>
        </div>
      </footer>

      {/* ACTUAL CUSTOMER CHAT WIDGET */}
      <ChatWidget workspaceId={WORKSPACE_ID} />
    </div>
  );
}

export default Landing;
