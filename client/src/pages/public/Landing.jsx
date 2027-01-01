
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
} from "lucide-react";
import { useState } from "react";
import ChatWidget from "../../components/widget/ChatWidget";
import "./Landing.css";

function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);

  const features = [
    {
      icon: MessageSquare,
      title: "Real-time conversations",
      description:
        "Connect with customers instantly through a live chat experience.",
    },
    {
      icon: Users,
      title: "Shared team inbox",
      description:
        "Bring customer conversations together in one organized workspace.",
    },
    {
      icon: Zap,
      title: "Smart assignment",
      description:
        "Assign conversations to the right support agents with ease.",
    },
    {
      icon: ShieldCheck,
      title: "Secure workspace",
      description:
        "Keep your team and customer conversations organized by workspace.",
    },
    {
      icon: BarChart3,
      title: "Customer management",
      description:
        "View customer information and their conversation history.",
    },
    {
      icon: CheckCircle2,
      title: "Conversation tracking",
      description:
        "Track open, closed, and assigned support conversations.",
    },
  ];

  const steps = [
    ["01", "Create a workspace", "Set up your support workspace."],
    ["02", "Add your team", "Invite agents to collaborate."],
    ["03", "Connect live chat", "Add the customer chat widget to your website."],
    ["04", "Support customers", "Manage and reply to conversations in real time."],
  ];

  return (
    <div className="landing-page">
      <header className="landing-header">
        <Link to="/" className="landing-brand">
          <span className="brand-icon">
            <MessageSquare size={21} />
          </span>
          <span>ConnectDesk</span>
        </Link>

        <button
          className="mobile-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={menuOpen ? "landing-nav open" : "landing-nav"}>
          <a href="#features" onClick={() => setMenuOpen(false)}>
            Features
          </a>

          <Link to="/demo" onClick={() => setMenuOpen(false)}>
            Live Demo
          </Link>

          <Link to="/login" onClick={() => setMenuOpen(false)}>
            Sign In
          </Link>

          <Link
            to="/register"
            className="nav-cta"
            onClick={() => setMenuOpen(false)}
          >
            Get Started <ArrowRight size={16} />
          </Link>
        </nav>
      </header>

      <main>
        <section className="landing-hero">
          <div className="hero-content">
            <div className="hero-label">
              <span className="status-dot" />
              CUSTOMER SUPPORT, SIMPLIFIED
            </div>

            <h1>
              Every customer conversation.
              <span> One connected workspace.</span>
            </h1>

            <p>
              Manage customer conversations, support agents, and live chat
              from one simple workspace. Give your customers the support
              experience they deserve.
            </p>

            <div className="hero-actions">
              <Link to="/register" className="primary-button">
                Create Free Workspace <ArrowRight size={18} />
              </Link>

              <Link to="/demo" className="secondary-button">
                Explore Live Demo
              </Link>
            </div>

            <div className="hero-trust">
              <CheckCircle2 size={17} />
              Simple setup · Team collaboration · Real-time messaging
            </div>
          </div>

          <div className="hero-visual">
            <div className="dashboard-preview">
              <div className="preview-topbar">
                <div className="preview-brand">
                  <span className="brand-icon">
                    <MessageSquare size={15} />
                  </span>
                  ConnectDesk
                </div>

                <span className="preview-online">
                  <span /> Live workspace
                </span>
              </div>

              <div className="preview-body">
                <aside className="preview-sidebar">
                  <div className="preview-side-title">WORKSPACE</div>
                  <div className="preview-side-active">▦ Overview</div>
                  <div className="preview-side-item">▤ Inbox</div>
                  <div className="preview-side-item">♙ Customers</div>
                  <div className="preview-side-item">♧ Agents</div>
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
                    <div>
                      <small>Open conversations</small>
                      <strong>24</strong>
                      <span>Active support</span>
                    </div>

                    <div>
                      <small>Total customers</small>
                      <strong>186</strong>
                      <span>Customer records</span>
                    </div>
                  </div>

                  <div className="preview-chat">
                    <div className="preview-chat-title">
                      <span>Recent conversation</span>
                      <span className="chat-live">● LIVE</span>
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
                <strong>Message received</strong>
                <small>Real-time communication</small>
              </span>
            </div>
          </div>
        </section>

        <section className="landing-features" id="features">
          <div className="section-heading">
            <span>BUILT FOR SUPPORT TEAMS</span>
            <h2>Everything you need to support customers</h2>
            <p>
              Simple tools that help your team stay connected and organized.
            </p>
          </div>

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
                </article>
              );
            })}
          </div>
        </section>

        <section className="landing-how">
          <div className="section-heading">
            <span>GET STARTED IN MINUTES</span>
            <h2>How ConnectDesk works</h2>
            <p>
              Get your customer support workspace running in four simple steps.
            </p>
          </div>

          <div className="steps-grid">
            {steps.map(([number, title, description]) => (
              <div className="step-card" key={number}>
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="landing-cta">
          <span>READY TO GET CONNECTED?</span>
          <h2>Make every customer conversation count.</h2>
          <p>
            Bring your support team and customer conversations together.
          </p>

          <Link to="/register" className="primary-button">
            Create Your Workspace <ArrowRight size={18} />
          </Link>
        </section>
      </main>

      <footer className="landing-footer">
        <Link to="/" className="landing-brand">
          <span className="brand-icon">
            <MessageSquare size={19} />
          </span>
          <span>ConnectDesk</span>
        </Link>

        <p>Customer conversations, simplified.</p>

        <div>
          <Link to="/demo">Live Demo</Link>
          <Link to="/login">Sign In</Link>
          <Link to="/register">Get Started</Link>
        </div>

        <small>
          © {new Date().getFullYear()} ConnectDesk. All rights reserved.
        </small>
      </footer>

      {/* ConnectDesk public website support chat */}
      <ChatWidget workspaceId="6b37c701d935ea23f69aa772" />
    </div>
  );
}

export default Landing;
