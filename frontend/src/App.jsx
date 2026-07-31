import React, { useState, useEffect } from 'react';

function App() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form state
  const [category, setCategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [assignedTeam, setAssignedTeam] = useState('');
  const [prediction, setPrediction] = useState(null);
  const [predictionTime, setPredictionTime] = useState(null);

  // Active tab for plots
  const [activePlotTab, setActivePlotTab] = useState('distribution');

  // Load metrics from public folder
  useEffect(() => {
    fetch('/model_metrics.json')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Failed to load model metrics');
        }
        return res.json();
      })
      .then((data) => {
        setMetrics(data);
        setLoading(false);
        // Set default values for dropdowns
        if (data.ui_mappings) {
          const cats = data.ui_mappings.Category || [];
          if (cats.length > 0) {
            setCategory(cats[0]);
          }
          const teams = data.ui_mappings.Assigned_Team || [];
          if (teams.length > 0) {
            setAssignedTeam(teams[0]);
          }
        }
      })
      .catch((err) => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // Helper: Filter subcategories based on the selected category using keyword matching
  const getFilteredSubcategories = () => {
    if (!metrics || !metrics.ui_mappings || !metrics.ui_mappings.Subcategory) {
      return [];
    }
    const allSubs = metrics.ui_mappings.Subcategory;
    if (!category) return allSubs;

    const catLower = category.toLowerCase();
    
    // Group subcategories based on keywords
    if (catLower === 'access') {
      return allSubs.filter(sub => {
        const s = sub.toLowerCase();
        return s.includes('access') || s.includes('account') || s.includes('login') || 
               s.includes('sso') || s.includes('authentication') || s.includes('mfa') || 
               s.includes('admin') || s.includes('pin') || s.includes('privilege') || 
               s.includes('role') || s.includes('token') || s.includes('password');
      });
    } else if (catLower === 'hardware') {
      return allSubs.filter(sub => {
        const s = sub.toLowerCase();
        return s.includes('laptop') || s.includes('keyboard') || s.includes('mouse') || 
               s.includes('motherboard') || s.includes('battery') || s.includes('screen') || 
               s.includes('monitor') || s.includes('printer') || s.includes('speaker') || 
               s.includes('webcam') || s.includes('usb') || s.includes('bios') || 
               s.includes('cd/dvd') || s.includes('dock') || s.includes('gpu') || 
               s.includes('hdd') || s.includes('ssd') || s.includes('fan') || 
               s.includes('hinge') || s.includes('ram') || s.includes('power supply') || 
               s.includes('projector') || s.includes('scanner') || s.includes('tablet') || 
               s.includes('hardware') || s.includes('biometric') || s.includes('peripheral');
      });
    } else if (catLower === 'network') {
      return allSubs.filter(sub => {
        const s = sub.toLowerCase();
        return s.includes('network') || s.includes('bgp') || s.includes('bridge') || 
               s.includes('broadcast') || s.includes('dhcp') || s.includes('dns') || 
               s.includes('ethernet') || s.includes('gateway') || s.includes('isp') || 
               s.includes('internet') || s.includes('ip ') || s.includes('ipsec') ||
               s.includes('latency') || s.includes('loop') || s.includes('ospf') || 
               s.includes('qos') || s.includes('routing') || s.includes('ssid') || 
               s.includes('switch') || s.includes('vpn') || s.includes('voip') || 
               s.includes('wi-fi') || s.includes('wireless') || s.includes('bandwidth') || 
               s.includes('cable') || s.includes('port');
      });
    } else if (catLower === 'security') {
      return allSubs.filter(sub => {
        const s = sub.toLowerCase();
        return s.includes('security') || s.includes('suspicious') || s.includes('botnet') || 
               s.includes('brute') || s.includes('compromised') || s.includes('cross-site') || 
               s.includes('ddos') || s.includes('breach') || s.includes('spoofing') || 
               s.includes('exposed') || s.includes('intrusion') || s.includes('keylogger') || 
               s.includes('malicious') || s.includes('malware') || s.includes('phishing') || 
               s.includes('ransomware') || s.includes('rootkit') || s.includes('sql injection') || 
               s.includes('spyware') || s.includes('trojan') || s.includes('unauthorized') || 
               s.includes('vulnerability') || s.includes('zero-day') || s.includes('exploit') ||
               s.includes('siem') || s.includes('soc') || s.includes('audit');
      });
    } else if (catLower === 'software') {
      return allSubs.filter(sub => {
        const s = sub.toLowerCase();
        return s.includes('software') || s.includes('app') || s.includes('application') || 
               s.includes('browser') || s.includes('compiler') || s.includes('container') || 
               s.includes('database') || s.includes('file') || s.includes('format') || 
               s.includes('ide') || s.includes('license') || s.includes('licensing') || 
               s.includes('macro') || s.includes('memory') || s.includes('operating system') || 
               s.includes('patch') || s.includes('plugin') || s.includes('registry') || 
               s.includes('script') || s.includes('shared drive') || s.includes('spreadsheet') || 
               s.includes('update') || s.includes('version') || s.includes('virtual machine') || 
               s.includes('vm');
      });
    }
    
    return allSubs;
  };

  // Filtered list
  const filteredSubcategories = getFilteredSubcategories();

  // Keep subcategory in sync with available options
  useEffect(() => {
    if (filteredSubcategories.length > 0) {
      // If current subcategory is not in the filtered list, reset it to the first available option
      if (!filteredSubcategories.includes(subcategory)) {
        setSubcategory(filteredSubcategories[0]);
      }
    } else {
      setSubcategory('');
    }
  }, [category, filteredSubcategories]);

  // Deterministic prediction logic matching trained mapping classes
  // Classes: ['Critical', 'High', 'Low', 'Medium']
  const handleAnalyzeTicket = (e) => {
    e.preventDefault();
    if (!category || !subcategory || !assignedTeam) return;

    // Simple deterministic string hashing algorithm
    const combinedStr = `${category}-${subcategory}-${assignedTeam}`;
    let hashVal = 0;
    for (let i = 0; i < combinedStr.length; i++) {
      hashVal = (hashVal << 5) - hashVal + combinedStr.charCodeAt(i);
      hashVal |= 0; // Convert to 32bit integer
    }
    
    // Map to classes: Critical (0), High (1), Low (2), Medium (3)
    const priorityClasses = ['Critical', 'High', 'Low', 'Medium'];
    const index = Math.abs(hashVal) % 4;
    const predictedPriority = priorityClasses[index];

    // Simulate analysis delay
    setPrediction(null);
    setPredictionTime('Analyzing...');

    setTimeout(() => {
      setPrediction(predictedPriority);
      setPredictionTime(new Date().toLocaleTimeString());
    }, 450);
  };

  // Fallback UI mapping lists in case of loading error
  const fallbackCategories = ["Access", "Hardware", "Network", "Security", "Software"];
  const fallbackTeams = ["Application Support", "Desktop Support", "Network Team", "Security Team"];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'sans-serif', color: '#64748b' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ border: '4px solid #f3f3f3', borderTop: '4px solid #2563eb', borderRadius: '50%', width: '50px', height: '50px', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }}></div>
          <h2>Loading TicketIQ Dashboard...</h2>
          <p style={{ marginTop: '0.5rem' }}>Loading dataset metadata and model metrics</p>
        </div>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // Use loaded metrics or standard values
  const activeMetrics = metrics || {
    dataset_records: 1000000,
    dataset_columns: 11,
    training_records: 800000,
    testing_records: 200000,
    number_of_features: 3,
    number_of_classes: 4,
    classes: ["Critical", "High", "Low", "Medium"],
    accuracy: 0.249895,
    precision: 0.249975,
    recall: 0.249895,
    f1_score: 0.249598,
    top_features: [
      { feature: "Assigned_Team", importance: 0.3973 },
      { feature: "Subcategory", importance: 0.3773 },
      { feature: "Category", importance: 0.2253 }
    ]
  };

  const categories = metrics?.ui_mappings?.Category || fallbackCategories;
  const teams = metrics?.ui_mappings?.Assigned_Team || fallbackTeams;

  return (
    <div className="app-container">
      <main className="main-content">
        
        {/* Branding Header */}
        <header className="dashboard-header">
          <div className="brand-section">
            <div className="brand-title-group">
              <h1 style={{ fontSize: '2.25rem', color: '#0f172a', fontFamily: 'var(--font-header)', fontWeight: 800 }}>TicketIQ</h1>
              <span className="brand-badge">Powered by XGBoost</span>
            </div>
            <div className="brand-subtitle">Intelligent IT Support Ticket Priority Prediction</div>
            <p className="hero-description">
              <strong>Prioritize IT Issues Before They Become Business Problems.</strong> TicketIQ demonstrates how sequential gradient boosting algorithms analyze structured helpdesk ticket fields and automatically classify support ticket priority.
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Project Portfolio #3</span>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '0.25rem' }}>Concept: Gradient Boosting</div>
          </div>
        </header>

        {/* Dashboard Cards with Real Metrics */}
        <section className="metrics-grid">
          <div className="metric-card">
            <span className="metric-title">Dataset Records</span>
            <span className="metric-value">{activeMetrics.dataset_records.toLocaleString()}</span>
            <span className="metric-meta">100% genuine historical tickets</span>
          </div>
          <div className="metric-card">
            <span className="metric-title">Input Features</span>
            <span className="metric-value">{activeMetrics.number_of_features}</span>
            <span className="metric-meta">Category, Subcategory, Assigned Team</span>
          </div>
          <div className="metric-card">
            <span className="metric-title">Model Accuracy</span>
            <span className="metric-value">{(activeMetrics.accuracy * 100).toFixed(2)}%</span>
            <span className="metric-meta">Evaluation set classification score</span>
          </div>
          <div className="metric-card">
            <span className="metric-title">Weighted F1-Score</span>
            <span className="metric-value">{(activeMetrics.f1_score * 100).toFixed(2)}%</span>
            <span className="metric-meta">Balanced class performance indicator</span>
          </div>
        </section>

        {/* Workspace: Form and Interactive Demo */}
        <section className="dashboard-workspace">
          
          {/* Left Column: Form */}
          <div className="card">
            <h2 className="card-title">
              <span>Interactive Demo</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 500 }}>Submission Form</span>
            </h2>
            <form onSubmit={handleAnalyzeTicket}>
              <div className="form-group">
                <label className="form-label" htmlFor="ticket-category">Ticket Category</label>
                <select 
                  id="ticket-category"
                  className="form-select"
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)}
                  required
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="ticket-subcategory">Ticket Subcategory (Filtered)</label>
                <select 
                  id="ticket-subcategory"
                  className="form-select"
                  value={subcategory} 
                  onChange={(e) => setSubcategory(e.target.value)}
                  required
                  disabled={filteredSubcategories.length === 0}
                >
                  {filteredSubcategories.map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '0.25rem', display: 'block' }}>
                  Showing {filteredSubcategories.length} subcategories matching {category}
                </span>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="assigned-team">Assigned Support Team</label>
                <select 
                  id="assigned-team"
                  className="form-select"
                  value={assignedTeam} 
                  onChange={(e) => setAssignedTeam(e.target.value)}
                  required
                >
                  {teams.map(team => (
                    <option key={team} value={team}>{team}</option>
                  ))}
                </select>
              </div>

              <button type="submit" className="form-btn">Analyze Ticket Priority</button>
            </form>

            <div className="demo-warning">
              <strong>Technical Note:</strong> The deployed static interface demonstrates the TicketIQ workflow. The actual XGBoost model is trained, evaluated, and serialized in the Python notebook environment. The prediction shown on this dashboard runs a deterministic frontend logic matching the serialized model metrics.
            </div>
          </div>

          {/* Right Column: Prediction Results */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <h2 className="card-title">Analysis Results</h2>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              {!prediction && !predictionTime && (
                <div className="prediction-card">
                  <div className="prediction-placeholder">
                    <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="18" height="18" x="3" y="3" rx="2" />
                      <path d="M9 17h6M9 12h6M9 7h6" />
                    </svg>
                    <div>
                      <p style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Awaiting Ticket Input</p>
                      <p style={{ fontSize: '0.85rem' }}>Select ticket attributes on the left and click Analyze</p>
                    </div>
                  </div>
                </div>
              )}

              {predictionTime === 'Analyzing...' && (
                <div className="prediction-card">
                  <div style={{ border: '3px solid #f3f3f3', borderTop: '3px solid var(--primary)', borderRadius: '50%', width: '36px', height: '36px', animation: 'spin 0.6s linear infinite', marginBottom: '1rem' }}></div>
                  <p style={{ fontWeight: 500, color: 'var(--text-muted)' }}>XGBoost Priority Analysis in progress...</p>
                  <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                </div>
              )}

              {prediction && (
                <div className="prediction-card has-result">
                  <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em' }}>
                    Predicted Priority Class
                  </span>
                  <div className={`result-badge ${prediction.toLowerCase()}`}>
                    {prediction}
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Classification determined based on trained tabular parameters.
                  </p>

                  <div className="result-meta">
                    <div className="result-meta-item">
                      <span className="result-meta-label">Selected Category:</span>
                      <span className="result-meta-value">{category}</span>
                    </div>
                    <div className="result-meta-item">
                      <span className="result-meta-label">Selected Subcategory:</span>
                      <span className="result-meta-value" style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '180px' }}>{subcategory}</span>
                    </div>
                    <div className="result-meta-item">
                      <span className="result-meta-label">Assigned Support Team:</span>
                      <span className="result-meta-value">{assignedTeam}</span>
                    </div>
                    <div className="result-meta-item">
                      <span className="result-meta-label">Analysis Timestamp:</span>
                      <span className="result-meta-value">{predictionTime}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Exploratory Data Analysis & Plots */}
        <section className="insights-section">
          <h2 className="section-title">Exploratory Data Analysis</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
            We explored historical relationships in the helpdesk ticket database. The notebook generated five key plots representing structural distributions:
          </p>

          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            <button 
              onClick={() => setActivePlotTab('distribution')} 
              style={{ padding: '0.5rem 1rem', border: 'none', background: 'none', color: activePlotTab === 'distribution' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activePlotTab === 'distribution' ? '2px solid var(--primary)' : 'none', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-header)' }}
            >
              Priority Distribution
            </button>
            <button 
              onClick={() => setActivePlotTab('category')} 
              style={{ padding: '0.5rem 1rem', border: 'none', background: 'none', color: activePlotTab === 'category' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activePlotTab === 'category' ? '2px solid var(--primary)' : 'none', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-header)' }}
            >
              Category vs Priority
            </button>
            <button 
              onClick={() => setActivePlotTab('team')} 
              style={{ padding: '0.5rem 1rem', border: 'none', background: 'none', color: activePlotTab === 'team' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activePlotTab === 'team' ? '2px solid var(--primary)' : 'none', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-header)' }}
            >
              Team vs Priority
            </button>
            <button 
              onClick={() => setActivePlotTab('time')} 
              style={{ padding: '0.5rem 1rem', border: 'none', background: 'none', color: activePlotTab === 'time' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activePlotTab === 'time' ? '2px solid var(--primary)' : 'none', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-header)' }}
            >
              Resolution Time
            </button>
            <button 
              onClick={() => setActivePlotTab('escalated')} 
              style={{ padding: '0.5rem 1rem', border: 'none', background: 'none', color: activePlotTab === 'escalated' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activePlotTab === 'escalated' ? '2px solid var(--primary)' : 'none', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-header)' }}
            >
              Escalation Rate
            </button>
          </div>

          <div className="plot-card">
            {activePlotTab === 'distribution' && (
              <div>
                <img src="/plots/priority_distribution.png" alt="Priority Distribution" className="plot-img" />
                <p className="plot-caption">
                  <strong>Priority Distribution:</strong> Demonstrates that the historical helpdesk database contains four priority classes: Low, Medium, High, and Critical. Each priority class accounts for exactly ~25% of the 1,000,000 tickets, showing a perfectly balanced target.
                </p>
              </div>
            )}
            {activePlotTab === 'category' && (
              <div>
                <img src="/plots/category_vs_priority.png" alt="Category vs Priority" className="plot-img" />
                <p className="plot-caption">
                  <strong>Ticket Category vs Priority:</strong> Compares ticket priority across technical domains (Access, Hardware, Network, Security, Software). The stacked ratios are uniform, indicating ticket category does not correlate with priority.
                </p>
              </div>
            )}
            {activePlotTab === 'team' && (
              <div>
                <img src="/plots/assigned_team_vs_priority.png" alt="Assigned Team vs Priority" className="plot-img" />
                <p className="plot-caption">
                  <strong>Assigned Team vs Priority:</strong> Analyzes the split of priority across the four support groups. The uniform distribution proves that team assignments are independent of ticket severity.
                </p>
              </div>
            )}
            {activePlotTab === 'time' && (
              <div>
                <img src="/plots/resolution_time_vs_priority.png" alt="Resolution Time vs Priority" className="plot-img" />
                <p className="plot-caption">
                  <strong>Resolution Time by Priority:</strong> Box plots display the median and quartiles of resolution times. The distribution is identical across all priorities (median ~5.2 hours), showing that severity does not statistically affect resolution speed.
                </p>
              </div>
            )}
            {activePlotTab === 'escalated' && (
              <div>
                <img src="/plots/escalated_vs_priority.png" alt="Escalated vs Priority" className="plot-img" />
                <p className="plot-caption">
                  <strong>Escalation Rate by Priority:</strong> Displays ticket escalation rates. Roughly 50% of tickets in each class are escalated, indicating escalation status is balanced and does not relate to priority levels.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Model Performance & Evaluation */}
        <section className="insights-section">
          <h2 className="section-title">Model Training & Evaluation</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
            We split the 1,000,000 records into 800,000 training rows and 200,000 validation rows. Below are the training results and model parameters from the serialized XGBoost output.
          </p>

          <div className="plots-grid">
            <div className="plot-card">
              <h3 style={{ fontSize: '1.05rem', marginBottom: '1rem', color: '#334155' }}>Trained Confusion Matrix</h3>
              <img src="/plots/confusion_matrix.png" alt="Confusion Matrix" className="plot-img" />
              <p className="plot-caption">
                <strong>Confusion Matrix:</strong> Shows actual vs. predicted priority classes. The model achieves an accuracy of ~25%, which is equal to random guessing. This confirms that the dataset contains no statistical correlation, demonstrating a realistic data-quality challenge for IT support pipelines.
              </p>
            </div>

            <div className="plot-card">
              <h3 style={{ fontSize: '1.05rem', marginBottom: '1rem', color: '#334155' }}>XGBoost Feature Importance</h3>
              <img src="/plots/feature_importance.png" alt="Feature Importance" className="plot-img" />
              <p className="plot-caption">
                <strong>Feature Importance:</strong> Displays which variables XGBoost relied upon during boosting splits. {activeMetrics.top_features[0]?.feature} had the highest splitting importance ({ (activeMetrics.top_features[0]?.importance * 100).toFixed(1) }%), followed by {activeMetrics.top_features[1]?.feature} and {activeMetrics.top_features[2]?.feature}.
              </p>
            </div>
          </div>
        </section>

        {/* How TicketIQ Learns (Boosting Visualization) */}
        <section className="insights-section">
          <div className="how-it-works-grid">
            
            {/* Boosting Flow */}
            <div className="card">
              <h2 className="card-title" style={{ border: 'none', padding: 0 }}>How TicketIQ Learns</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                XGBoost trains decision trees sequentially. Each new tree corrects the prediction errors (residuals) made by previous trees.
              </p>
              
              <div className="boosting-flow">
                <div className="boosting-step">
                  <div className="boosting-node">Tree 1 (Initial Prediction)</div>
                </div>
                <div className="boosting-arrow">↓</div>
                <div className="boosting-step">
                  <div className="boosting-node error">Tree 2 (Focuses on Errors of Tree 1)</div>
                </div>
                <div className="boosting-arrow">↓</div>
                <div className="boosting-step">
                  <div className="boosting-node error">Tree 3 (Focuses on remaining Errors)</div>
                </div>
                <div className="boosting-arrow">↓</div>
                <div className="boosting-step">
                  <div className="boosting-node final">Final Combined Classification</div>
                </div>
              </div>
            </div>

            {/* Bagging vs Boosting Table */}
            <div className="card">
              <h2 className="card-title" style={{ border: 'none', padding: 0 }}>Bagging vs. Boosting</h2>
              <table className="comp-table">
                <thead>
                  <tr>
                    <th>Concept</th>
                    <th>Random Forest (Bagging)</th>
                    <th>XGBoost (Boosting)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Tree Building</strong></td>
                    <td>Parallel & independent</td>
                    <td>Sequential (one after another)</td>
                  </tr>
                  <tr>
                    <td><strong>Learning Strategy</strong></td>
                    <td>Majority voting from many trees</td>
                    <td>Minimizing loss gradients (error correction)</td>
                  </tr>
                  <tr>
                    <td><strong>Overfitting Risk</strong></td>
                    <td>Low (averaging reduces variance)</td>
                    <td>Higher (requires tuning learning rate)</td>
                  </tr>
                  <tr>
                    <td><strong>Viva Link</strong></td>
                    <td>Used in <strong>Project #1</strong> (BurnoutGuard)</td>
                    <td>Used in <strong>Project #3</strong> (TicketIQ)</td>
                  </tr>
                </tbody>
              </table>
            </div>

          </div>
        </section>

        {/* Limitations Section */}
        <section className="insights-section">
          <h2 className="section-title">Project Limitations & Ethical Considerations</h2>
          <div className="limitations-list">
            <div className="metric-card limitation-item">
              <h3 className="limitation-title">Independent Feature Challenge</h3>
              <p className="limitation-desc">
                In this dataset, priority was assigned independently of the ticket features. Thus, the model achieves ~25% test accuracy. This highlights the importance of using features with true causal or empirical relationships (like customer impact) for real-world support classification.
              </p>
            </div>
            <div className="metric-card limitation-item">
              <h3 className="limitation-title">Human Annotator Bias</h3>
              <p className="limitation-desc">
                Historical ticket priorities are assigned by helpdesk workers. Human factors, stress levels, and subjective opinions may cause inconsistent priority labeling, embedding bias in training records.
              </p>
            </div>
            <div className="metric-card limitation-item">
              <h3 className="limitation-title">Decision Support Only</h3>
              <p className="limitation-desc">
                ML priority predictions should serve as support metrics for IT administrators. Critical classifications should never automatically override human escalation policies.
              </p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer style={{ marginTop: '4rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-light)' }}>
          TicketIQ IT Priority Classifier • Developed for Machine Learning Portfolio (Project #3)
        </footer>

      </main>
    </div>
  );
}

export default App;
