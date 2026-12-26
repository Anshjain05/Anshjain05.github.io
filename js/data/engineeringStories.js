// @ts-check
/**
 * All content for the "Engineering case studies" section.
 * js/stories.js draws the page from this file, so adding a story here is enough.
 *
 * In `impact`, wrap words in **double asterisks** to make them bold.
 * In a badge, an arrow (→) is read out as "to" by screen readers.
 *
 * @typedef {'Production Debugging' | 'Architecture & Optimization' | 'Automation & Tooling'} StoryCategory
 *
 * @typedef {Object} EngineeringStory
 * @property {string} id              Unique, lowercase with hyphens. Also the link: #story-<id>
 * @property {string} title
 * @property {StoryCategory} category
 * @property {string} role
 * @property {string} metricBadge     Main result, for example "1 Hr → 5 Mins"
 * @property {string} secondaryBadge
 * @property {string} shortSummary    Shown on the card
 * @property {string[]} techStack
 * @property {string} context
 * @property {string[]} approach
 * @property {string[]} impact
 * @property {string} takeaway        One line
 * @property {boolean} featured       true gives the card the full width
 *
 * @typedef {Object} ImpactMetric
 * @property {string} value
 * @property {string} label
 * @property {string} detail
 */

/** Filter buttons, in order. @type {StoryCategory[]} */
const storyCategories = ['Production Debugging', 'Architecture & Optimization', 'Automation & Tooling'];

/** @type {ImpactMetric[]} */
const impactMetrics = [
  { value: '6 / 9', label: 'Production pipelines built across 2 client engagements', detail: '0 failures' },
  { value: '90%+', label: 'Daily API ingestion runtime reduction', detail: '1 hr → 5 mins' },
  { value: 'DP-700', label: 'Microsoft Fabric Data Engineer Associate', detail: 'Certified' },
  { value: '3×', label: 'Formal company awards', detail: '1× Pat on the Back, 2× Spot Awards' },
];

/** @type {EngineeringStory[]} */
const engineeringStories = [
  {
    id: 'three-day-blocker',
    title: 'Unblocking a 3-Day Issue That Stumped Microsoft Support',
    category: 'Production Debugging',
    role: 'Lead Troubleshooter',
    metricBadge: '3 Days → 2 Hours',
    secondaryBadge: 'Microsoft-Documented',
    shortSummary: 'Resolved a critical production integration blocker in 2 hours after 3 working days of investigation involving teammates, the client, and Microsoft Support—earning a spot in Microsoft\'s documentation.',
    techStack: ['Microsoft Fabric', 'Cloud Pipelines', 'Diagnostics'],
    context: 'A business-critical data integration project stalled for 3 full working days due to a stubborn technical blocker. Two teammates, the client\'s engineering team, and Microsoft Support engineers had all been debugging it without finding a resolution.',
    approach: [
      'Stepped back from existing assumptions and isolated the exact failure boundary.',
      'Systematically tested alternative configuration paths and execution flows.',
      'Engineered a clean, reliable workaround within 2 hours that bypassed the underlying limitation safely.',
    ],
    impact: [
      'Unblocked the production timeline immediately with zero downstream regressions.',
      'Received direct appreciation from both the client and Microsoft Support.',
      'The Microsoft Support Engineer requested the exact workaround and added it to their documentation for future engineers facing the same issue.',
    ],
    takeaway: 'When stuck on vendor or platform blockers, stepping back to question assumptions beats brute-force retries.',
    featured: true,
  },
  {
    id: 'stored-procedure-fix',
    title: 'Fixing a Failing Stored Procedure in 15 Minutes',
    category: 'Production Debugging',
    role: 'Production Support & SQL Debugging',
    metricBadge: '3+ Hrs → 15 Mins',
    secondaryBadge: 'Zero Recurrence',
    shortSummary: 'Isolated and fixed a production SQL Stored Procedure bug in 15 minutes the morning after a 3-hour late-night debugging session had stalled.',
    techStack: ['SQL Server', 'Stored Procedures', 'ETL Pipelines'],
    context: 'During an active production engagement, a failing SQL Stored Procedure was triggering pipeline failures. A team debugging session of over 3 hours (until 9:00 PM) had not yet isolated a working fix.',
    approach: [
      'Picked up the issue fresh the next morning and traced the execution flow and data inputs directly.',
      'Pinpointed the exact root cause quickly instead of patching symptoms.',
      'Applied a clean, minimal fix to the Stored Procedure and verified end-to-end pipeline execution.',
    ],
    impact: [
      'Restored full pipeline stability in just 15 minutes.',
      'The fix has remained live in production ever since with zero repeat failures.',
    ],
    takeaway: 'Calm, methodical root-cause tracing resolves issues faster than hurried trial-and-error.',
    featured: false,
  },
  {
    id: 'invoice-incident',
    title: '9 PM IST Production Invoice Incident & Automated Backfill',
    category: 'Production Debugging',
    role: 'On-Call Incident Owner',
    metricBadge: '9 PM Incident',
    secondaryBadge: 'Zero Data Loss',
    shortSummary: 'Owned an urgent 9 PM IST client-raised invoice issue, diagnosed a third-party source miscommunication, and deployed a safe automated backfill to protect critical data.',
    techStack: ['REST APIs', 'Automated Backfill', 'Production ETL'],
    context: 'At 9:00 PM IST, a client raised an urgent production alert impacting business-critical invoice data. There was immediate pressure to restore accuracy without breaking the live production API.',
    approach: [
      'Triaged the logs immediately and verified the issue did not originate from our pipeline—it stemmed from a miscommunication on the third-party source system\'s side.',
      'Recognized that pushing an unvetted change directly to the production API carried high risk.',
      'Built and deployed an automated backfill workaround to safely capture and reconcile all missing invoice data.',
      'Once stabilized, coordinated the clean permanent API payload adjustment with minor process updates.',
    ],
    impact: [
      'Protected 100% of business-critical invoice data with zero client disruption.',
      'Earned strong appreciation from the client for fast, transparent, after-hours ownership.',
    ],
    takeaway: 'Under production pressure, protect data integrity first with a safe containment fix—then implement the permanent architectural update.',
    featured: false,
  },
  {
    id: 'incremental-api-load',
    title: 'Cutting Daily API Load Time by 90%+ via Incremental Ingestion',
    category: 'Architecture & Optimization',
    role: 'Data Engineer',
    metricBadge: '1 Hr → 5 Mins',
    secondaryBadge: '90%+ Faster',
    shortSummary: 'Challenged an assigned 1-hour daily full-load API process and re-engineered it into an incremental load completing in 5 minutes.',
    techStack: ['REST APIs', 'Incremental Loading', 'Microsoft Fabric'],
    context: 'After transitioning to an existing production project, I was assigned to maintain a daily API ingestion job configured as a full load taking ~1 hour every run.',
    approach: [
      'Rather than treating the 1-hour runtime as fixed, I analyzed the API\'s response patterns, timestamps, and pagination behavior.',
      'Designed and tested an incremental loading strategy to fetch only new and modified records.',
      'Validated data completeness and edge cases before moving it into daily production runs.',
    ],
    impact: [
      'Cut daily execution time from **1 hour down to 5 minutes** (90%+ reduction).',
      'Lowered compute consumption, reduced API load, and improved data freshness.',
    ],
    takeaway: 'Always question inherited defaults—small architectural shifts create compounding time and cost savings.',
    featured: false,
  },
  {
    id: 'fabric-over-power-automate',
    title: 'Architecting a Fabric Pipeline Over Power Automate (ERP Client)',
    category: 'Architecture & Optimization',
    role: 'Client-Facing Technical Lead',
    metricBadge: 'Architecture',
    secondaryBadge: 'Client-Approved',
    shortSummary: 'Convinced both management and an enterprise ERP client to replace a proposed Power Automate workflow with a scalable Microsoft Fabric email-notification pipeline—and delivered it end-to-end.',
    techStack: ['Microsoft Fabric', 'Pipeline Orchestration', 'ERP Integration'],
    context: 'During a high-pressure, business-critical ERP integration where I served as the primary client-facing lead, the client needed an automated email-notification workflow and proposed using Power Automate.',
    approach: [
      'Evaluated maintainability, scalability, and monitoring trade-offs between Power Automate and keeping orchestration unified inside Microsoft Fabric.',
      'Proposed a cleaner Fabric pipeline architecture during the stakeholder call and aligned both my manager and the client on the approach.',
      'Built, tested, and walked the client through the production pipeline end-to-end.',
    ],
    impact: [
      'Delivered one of the cleanest, most maintainable pipelines on the engagement.',
      'Received direct praise from the client during the final walkthrough for taking ownership and delivering a better solution than originally scoped.',
    ],
    takeaway: 'Strong data engineers don\'t just implement tickets—they advise on the right architecture and earn stakeholder trust to deliver it.',
    featured: false,
  },
  {
    id: 'python-automation-suite',
    title: 'Python Automation Suite & 200+ Endpoint API Web Scraper',
    category: 'Automation & Tooling',
    role: 'Automation Developer',
    metricBadge: '4 Hrs → 10 Mins',
    secondaryBadge: '200+ APIs',
    shortSummary: 'Replaced days of repetitive manual JSON mapping, API documentation parsing, and QA tasks with custom Python tools and a 200+ endpoint web scraper.',
    techStack: ['Python', 'Web Scraping', 'JSON Schema Mapping', 'QA Automation'],
    context: 'Repetitive manual workflows were creating major bottlenecks: a QA process took 5–8 hours manually, complex JSON mappings took ~4 hours each with repeated prompt iterations, and creating JSON files from web API documentation for 200+ endpoints risked taking days.',
    approach: [
      'Built a lightweight Python utility for the QA team to automate repetitive validation checks.',
      'Replaced manual/AI-assisted JSON mapping with a deterministic Python code generator to produce consistent mapping scripts automatically.',
      'Engineered a Python web scraper to parse web API documentation and generate all 200+ endpoint JSON schemas automatically.',
    ],
    impact: [
      'QA workflow dropped from **5–8 hours to minutes** (still actively used by the QA team today).',
      'JSON mapping + QA verification dropped from **4+ hours to under 10 minutes**.',
      'Completed all **200+ API endpoint JSON files in 2–3 hours**.',
    ],
    takeaway: 'If a manual engineering workflow repeats more than twice, spend an hour automating it properly.',
    featured: false,
  },
  {
    id: 'reliable-delivery',
    title: 'Consistent Delivery & Reliability Under Pressure',
    category: 'Architecture & Optimization',
    role: 'Core Data Engineer',
    metricBadge: '6 / 9 Pipelines',
    secondaryBadge: '0 Failures',
    shortSummary: 'Built 6 of 9 full-fledged production pipelines across 2 client engagements with zero failures, earning 1× Pat on the Back, 2× Spot Awards, and direct CTO recognition on early POCs.',
    techStack: ['Microsoft Fabric', 'Azure', 'SQL', 'Client Delivery'],
    context: 'Across two major client-facing engagements and early Proof of Concepts (POCs), consistent delivery, attendance, and production stability were critical to maintaining client trust.',
    approach: [
      'Maintained near-100% scrum/meeting punctuality—including catching an early-morning 5:30 AM IST invite for an 8:30 AM IST client call and representing the team solo on time.',
      'Handled urgent last-minute client enhancement requests smoothly while keeping background issues resolved with zero client-facing downtime.',
      'Earned formal **DP-700 (Microsoft Fabric Data Engineer Associate)** certification alongside daily production ownership.',
    ],
    impact: [
      '**6 of 9** production pipelines delivered personally (**0 failures** to date).',
      'Awarded **1× Pat on the Back** (monthly award) and **2× Spot Awards**.',
      'Multiple early POCs recognized directly by the **CTO**.',
    ],
    takeaway: 'Technical depth matters most when paired with dependability and consistent execution.',
    featured: false,
  },
];
