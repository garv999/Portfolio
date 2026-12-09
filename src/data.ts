// All site content lives here, so updating the portfolio never means touching layout code.

import flashcardImg from './assets/ai-flashcard-generator.webp';
import flashcardThumb from './assets/ai-flashcard-generator-960.webp';
import ecommerceImg from './assets/ecommerce-product-analytics.webp';
import ecommerceThumb from './assets/ecommerce-product-analytics-720.webp';
import electricityImg from './assets/electricity-bill-insights.webp';
import linkedinImg from './assets/linkedin-job-analysis.webp';
import portraitImg from './assets/garv.webp';

export const profile = {
  name: 'Garv Agarwal',
  role: 'Data & AI Engineer',
  email: 'agarwalgarv494@gmail.com',
  linkedin: 'https://www.linkedin.com/in/garv-agarwal-0273161b9/',
  github: 'https://github.com/garv999',
  resume: `${import.meta.env.BASE_URL}Garv_Agarwal_Resume.pdf`,
  status: 'Open to Data & AI roles',
  photo: portraitImg,
};

export type Figure =
  // thumb: a smaller copy for the home-page card, as [file, pixel width]; src is 1400px wide
  | { kind: 'image'; src: string; alt: string; position?: string; cardPosition?: string; thumb?: [string, number] }
  | { kind: 'code'; lines: string[] };

/** Small live chart on a featured card. Values come straight from the project's data or CI. */
export type CardChart =
  | { kind: 'line'; label: string; values: number[]; peak: string }
  | { kind: 'tests'; label: string; passed: number; total: number };

export interface Project {
  slug: string; // GitHub repository name
  featured?: boolean; // shown as an image card at the top of the work section
  chart?: CardChart; // only for featured cards
  name: string;
  summary: string; // one line for the work list
  year: string;
  tagline: string; // longer line for the project page
  role: string;
  stack: string;
  live?: string;
  code: string;
  figure: Figure;
  caption: string;
  problem: string;
  approach: string;
  result: string;
  numbers: { value: string; label: string }[];
}

const gh = (repo: string) => `https://github.com/garv999/${repo}`;

export const projects: Project[] = [
  {
    slug: 'ai-flashcard-generator',
    featured: true,
    chart: { kind: 'tests', label: 'tests passing in CI', passed: 118, total: 118 },
    name: 'AI Flashcard Generator',
    summary: 'study app that turns notes and PDFs into flashcards and an AI tutor',
    year: '2026',
    tagline:
      'A study app that turns any topic or PDF into flashcards, answers questions from your own notes, and predicts what you are about to forget.',
    role: 'Solo build',
    stack: 'React, RAG, machine learning',
    live: 'https://ai-flashcard-generator-six.vercel.app/',
    code: gh('ai-flashcard-generator'),
    figure: { kind: 'image', src: flashcardImg, alt: 'AI Flashcard Generator dashboard with decks, mastery, daily goal, streak and the AI Coach', position: 'center top', thumb: [flashcardThumb, 960] },
    caption: 'The live app. Study progress, goals and the forgetting-risk model run in the browser.',
    problem: "Flashcard apps schedule reviews with fixed rules and can't answer questions about your own material.",
    approach:
      'A **RAG tutor** splits each PDF into overlapping chunks, embeds them and retrieves the closest passages, then answers with **page-level citations**. A **logistic regression model written from scratch** scores every card’s forgetting risk from its review history.',
    result:
      'The model is evaluated with **ROC-AUC, PR-AUC, F1, Brier score and calibration** against the standard spaced-repetition baseline on identical reviews. The codebase ships with **118 automated tests** running in CI.',
    numbers: [
      { value: '118', label: 'automated tests' },
      { value: 'RAG', label: 'with page citations' },
      { value: '0', label: 'API keys exposed in the browser' },
    ],
  },
  {
    slug: 'ecommerce-product-analytics',
    featured: true,
    // Monthly revenue (GBP) from data/processed/cleaned_online_retail.csv, Dec 2009 to Nov 2011.
    // Dec 2011 is left out because the dataset stops on 9 Dec, so that month is incomplete.
    chart: {
      kind: 'line',
      label: 'Monthly revenue, Dec 2009 – Nov 2011',
      peak: '£1.17M peak',
      values: [
        686654, 557319, 506371, 699609, 594609, 599986, 639067, 591637, 604243, 831615, 1036680, 1172336,
        884592, 569445, 447137, 595501, 469200, 678595, 661214, 600091, 645344, 952838, 1039319, 1161817,
      ],
    },
    name: 'Ecommerce Product Analytics',
    summary: 'who drives revenue for an online retailer, and who is about to leave',
    year: '2026',
    tagline:
      'Customer and revenue analysis of a real online retailer, from raw transactions to a live dashboard with clear business recommendations.',
    role: 'Solo build',
    stack: 'Python, Pandas, SQL, Next.js',
    live: 'https://ecommerce-product-analytics.vercel.app/',
    code: gh('ecommerce-product-analytics'),
    figure: { kind: 'image', src: ecommerceImg, alt: 'Ecommerce analytics dashboard', position: 'left top', thumb: [ecommerceThumb, 720] },
    caption: 'The live dashboard: revenue, orders and customers, with filters and auto-generated insights.',
    problem:
      'The UCI Online Retail II dataset has 1.07M raw transactions full of cancellations, returns and missing customer IDs. The questions: who actually drives revenue, and who is about to leave?',
    approach:
      'Cleaned the data down to **805K valid rows** with Pandas and SQL, scored every customer on recency, frequency and spend (**RFM segmentation**), tracked **monthly cohort retention**, and flagged churn with 30 and 90-day recency rules. Shipped as a Streamlit prototype, then a Next.js dashboard.',
    result:
      'The **top 20% of customers drive 77% of revenue** (the top 10% alone drive 64%). **2,991 customers** were flagged as churned and **1,241 as at risk**, with retention dropping sharply after the first purchase.',
    numbers: [
      { value: '805K', label: 'clean transactions' },
      { value: '77%', label: 'revenue from the top 20%' },
      { value: '£480', label: 'average order value' },
    ],
  },
  {
    slug: 'Browser-automation-agent',
    name: 'Browser Automation Agent',
    summary: 'places product returns on shopping sites straight from a spreadsheet',
    year: '2026',
    tagline:
      'A Playwright agent that reads return requests from Excel, places the returns on Flipkart and Amazon, and writes the outcome of every item back to the sheet.',
    role: 'Solo build',
    stack: 'Python, Playwright, Flask, pytest',
    code: gh('Browser-automation-agent'),
    figure: {
      kind: 'code',
      lines: [
        'order_id               sku               return_status   task_status',
        'OD337974610559997100   JEAHJHY3CBJYNZNW  Placed          Done',
        'OD337974610559997100   JEAH87B2GRCCS3DZ  Placed          Done',
        'OD337974610559997100   DREHHF5SKMVFGUKU  Out of window   Done',
        'OD337974610559997100   DREHK6H2PN8XX6ZM  Support Needed  Needs human review',
        '403-7712345-9911223    B0C1AZ1111        Placed          Done',
      ],
    },
    caption: 'One order, four items, four different outcomes, none affecting the others.',
    problem:
      'Returning several items from one order is repetitive, and every item can end differently: placed, out of window, already refunded or needing support.',
    approach:
      'A **platform-agnostic runner** with one adapter per site: Flipkart returns items one at a time, Amazon submits them in a batch and falls back when it can’t. Each row is **written back before the agent moves on**, failures are contained at item, order and login level, and ambiguous matches go to **human review** instead of being guessed.',
    result:
      'Covered by **98 automated tests**, including **19 end-to-end tests** that drive a real Chromium browser against a mock storefront. Navigation, session reuse and order lookup were also checked on the live Flipkart site.',
    numbers: [
      { value: '98', label: 'automated tests' },
      { value: '19', label: 'end-to-end browser tests' },
      { value: '2', label: 'platforms supported' },
    ],
  },
  {
    slug: 'electricity-bill-insights',
    name: 'Electricity Bill Insights',
    summary: 'reads electricity bills in any format and turns them into clean data',
    year: '2025',
    tagline:
      'An LLM pipeline that reads electricity bills in any format and turns them into structured data and follow-up tasks, built during my Biosarthi internship.',
    role: 'Data & Automation Intern, Biosarthi',
    stack: 'Python, n8n, LLM API, Flask, SQLite',
    code: gh('electricity-bill-insights'),
    figure: { kind: 'image', src: electricityImg, alt: 'n8n workflow for bill extraction', position: 'center' },
    caption: 'The n8n workflow: webhook, text extraction, LLM analysis, then posting to the ERP.',
    problem: 'Bills arrived as PDFs, photos and Excel files, and every one had to be read and typed in by hand.',
    approach:
      'An **n8n workflow** extracts the text with PDF.co, then an **LLM with a schema-constrained prompt** returns structured JSON: billing period, units, rates, charges, anomalies and savings tips. Flask APIs recover malformed model output, SQLite stores monthly trends, and insights are posted to the ERP as tasks.',
    result: 'Manual bill-processing effort dropped by **about 80%**, with every bill landing in the same structured format.',
    numbers: [
      { value: '~80%', label: 'less manual work' },
      { value: '3', label: 'input formats: PDF, image, Excel' },
      { value: '5', label: 'automated workflow steps' },
    ],
  },
  {
    slug: 'linkedin-job-analysis',
    name: 'LinkedIn Job Analysis',
    summary: 'dashboard of the skills and cities behind data-role job postings',
    year: '2025',
    tagline: 'An interactive dashboard that shows which titles, cities and skills dominate data-role job postings.',
    role: 'Solo build',
    stack: 'Python, Pandas, Plotly, Streamlit',
    live: 'https://linkedin-job-analysis-happ5gh6brnnuiraz75zbgo.streamlit.app/',
    code: gh('linkedin-job-analysis'),
    figure: { kind: 'image', src: linkedinImg, alt: 'Job posting analysis dashboard', position: 'center top' },
    caption: 'The Streamlit dashboard with summary metrics, top titles and a location filter.',
    problem: 'Job seekers in data roles want to know which skills and locations actually matter, not guesses.',
    approach:
      'Analysed a Kaggle dataset of **3,909 data-role postings** across 2,079 titles and 191 US cities: cleaned it with Pandas, extracted skills from job descriptions by keyword matching, parsed salary ranges, and built a **Streamlit and Plotly** dashboard with a location filter.',
    result: '**Python (53%), SQL (52%) and Excel (48%)** lead skill demand. The dashboard is deployed publicly on Streamlit Cloud.',
    numbers: [
      { value: '3,909', label: 'job postings analysed' },
      { value: '191', label: 'cities covered' },
      { value: '53%', label: 'postings asking for Python' },
    ],
  },
  {
    slug: 'Breast-cancer-prediction',
    name: 'Breast Cancer Prediction',
    summary: 'predicts whether a tumour is malignant from cell measurements',
    year: '2024',
    tagline: 'A classic supervised-learning study: predicting whether a tumour is malignant from cell-nucleus measurements.',
    role: 'Solo build',
    stack: 'Python, Scikit-learn, Pandas',
    code: gh('Breast-cancer-prediction'),
    figure: {
      kind: 'code',
      lines: [
        '              precision    recall  f1-score   support',
        '',
        '      benign       0.96      1.00      0.98       107',
        '   malignant       1.00      0.92      0.96        64',
        '',
        '    accuracy                           0.97       171',
      ],
    },
    caption: 'Test-set results for the tuned SVM on 171 held-out samples.',
    problem: 'Classify tumours as malignant or benign from 30 features measured on digitised biopsy images.',
    approach:
      'Scaled the Wisconsin dataset (**569 samples, 30 features**), compared **6 classifiers** (logistic regression, LDA, KNN, decision tree, naive Bayes, SVM) with cross-validation, used PCA to visualise decision boundaries, and tuned an SVM with **GridSearchCV**.',
    result:
      'The best model, a linear SVM, reached **98% cross-validated accuracy** and **97% test accuracy**, with **100% precision on malignant cases**.',
    numbers: [
      { value: '97%', label: 'test accuracy' },
      { value: '6', label: 'classifiers compared' },
      { value: '100%', label: 'precision on malignant cases' },
    ],
  },
];

export const experience = [
  {
    role: 'Forward Deployed Engineer',
    company: 'Incirco Ventures LLP',
    dates: 'Aug 2026 – now',
    points: [
      'Maintain the data pipelines that keep orders, invoices and inventory in sync between business platforms and the ERP.',
      'Trace mismatched figures back to their source and fix data-integrity issues in production financial data, such as duplicate records and discount errors that skewed totals.',
    ],
  },
  {
    role: 'Forward Deployed Engineer Intern',
    company: 'Incirco Ventures LLP',
    dates: 'Mar – Jul 2026',
    points: [
      'Built integration pipelines with REST APIs, scheduled jobs and webhooks to sync orders, invoices, inventory and product data with the ERP.',
      'Designed master-data mapping and validation for products, locations and tax rules, with automated checks for missing fields and duplicates.',
    ],
  },
  {
    role: 'Data Science Intern',
    company: 'Fierynet Technology LLP',
    dates: 'Aug 2025',
    points: [
      'Cleaned and preprocessed business datasets so they were ready for analysis and modelling.',
      'Built baseline machine-learning models with Scikit-learn and presented the findings through visualisations.',
    ],
  },
  {
    role: 'Data & Automation Intern',
    company: 'Biosarthi',
    dates: 'Jun – Jul 2025',
    points: [
      'Built an LLM pipeline with n8n, Flask and SQLite that turns electricity bills in PDF, image or Excel format into structured data.',
      'Added fallback parsing for messy model output and pushed insights to the ERP as follow-up tasks, cutting manual processing by about 80%.',
    ],
  },
];

/** Skills strip under the intro, grouped for data and AI roles. */
export const skills = [
  { label: 'Data analysis', items: ['Python', 'SQL', 'Pandas', 'NumPy', 'Excel'] },
  { label: 'BI & visualisation', items: ['Power BI', 'Tableau', 'Plotly', 'Streamlit'] },
  { label: 'Machine learning & AI', items: ['Scikit-learn', 'Model evaluation', 'LLM APIs', 'RAG', 'Embeddings', 'Prompt engineering'] },
  { label: 'Data engineering', items: ['ETL pipelines', 'REST APIs', 'Flask', 'SQLite', 'n8n', 'Git'] },
];

export const about = {
  education: { degree: 'B.Tech, Computer Science and Engineering', school: 'Bennett University', years: '2022 – 2026' },
  certifications: [
    { name: 'Databases and SQL for Data Science with Python', issuer: 'IBM', url: 'https://coursera.org/share/9b5fb32f390cd158200230a690ae8035' },
    { name: 'Excel Basics for Data Analysis', issuer: 'IBM', url: 'https://coursera.org/share/1290d3cd419fc52aad4f835c513ff006' },
  ],
  recognition: { title: 'Rank 11, Smart BU Hackathon 2024', note: 'university round of Smart India Hackathon' },
};
