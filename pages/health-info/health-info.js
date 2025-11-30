// Health Info Page Functionality
class HealthInfoPage {
    constructor() {
        this.articles = [];
        this.drugs = [];
        this.currentArticleFilter = '';
        this.currentArticleSearch = '';
        
        this.init();
    }

    async init() {
        await this.loadArticles();
        await this.loadDrugDatabase();
        this.bindEvents();
    }

    async loadArticles() {
        try {
            const articlesGrid = document.getElementById('articles-grid');
            if (!articlesGrid) return;

            // Show loading
            articlesGrid.innerHTML = '<div class="loading-spinner"><div class="spinner"></div><p>Loading health articles...</p></div>';

            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Sample articles data
            this.articles = [
                {
                    id: 1,
                    title: 'Understanding Blood Pressure Medications',
                    category: 'medication',
                    excerpt: 'Learn about different types of blood pressure medications and how they work to keep your heart healthy.',
                    image: 'bp-meds.jpg',
                    author: 'Dr. Sarah Chen',
                    readTime: '5 min',
                    date: '2024-01-15'
                },
                {
                    id: 2,
                    title: 'Managing Diabetes: A Comprehensive Guide',
                    category: 'conditions',
                    excerpt: 'Essential tips for managing diabetes through medication, diet, and lifestyle changes.',
                    image: 'diabetes-guide.jpg',
                    author: 'Dr. Michael Rodriguez',
                    readTime: '8 min',
                    date: '2024-01-10'
                },
                {
                    id: 3,
                    title: 'The Importance of Medication Adherence',
                    category: 'wellness',
                    excerpt: 'Why taking your medications as prescribed is crucial for treatment success and overall health.',
                    image: 'medication-adherence.jpg',
                    author: 'Pharmacist Lisa Wang',
                    readTime: '4 min',
                    date: '2024-01-08'
                },
                {
                    id: 4,
                    title: 'Heart-Healthy Nutrition Tips',
                    category: 'nutrition',
                    excerpt: 'Discover foods that support cardiovascular health and help manage cholesterol levels.',
                    image: 'heart-healthy.jpg',
                    author: 'Nutritionist Emily Johnson',
                    readTime: '6 min',
                    date: '2024-01-05'
                },
                {
                    id: 5,
                    title: 'Understanding Anxiety Medications',
                    category: 'mental-health',
                    excerpt: 'A guide to common anxiety medications, their benefits, and potential side effects.',
                    image: 'anxiety-meds.jpg',
                    author: 'Dr. James Thompson',
                    readTime: '7 min',
                    date: '2024-01-03'
                },
                {
                    id: 6,
                    title: 'Cold and Flu Season Preparation',
                    category: 'wellness',
                    excerpt: 'How to prepare for cold and flu season with the right medications and preventive measures.',
                    image: 'cold-flu.jpg',
                    author: 'Pharmacist Maria Garcia',
                    readTime: '5 min',
                    date: '2024-01-01'
                }
            ];

            this.displayArticles();

        } catch (error) {
            console.error('Failed to load articles:', error);
            this.showError('Failed to load health articles. Please try again later.');
        }
    }

    async loadDrugDatabase() {
        // Sample drug database
        this.drugs = [
            {
                name: 'Lisinopril',
                generic: 'Lisinopril',
                class: 'ACE Inhibitor',
                uses: ['High blood pressure', 'Heart failure'],
                sideEffects: ['Cough', 'Dizziness', 'Headache'],
                precautions: ['Pregnancy', 'Kidney disease', 'Dehydration'],
                interactions: ['Diuretics', 'NSAIDs', 'Lithium']
            },
            {
                name: 'Metformin',
                generic: 'Metformin',
                class: 'Biguanide',
                uses: ['Type 2 diabetes'],
                sideEffects: ['Nausea', 'Diarrhea', 'Stomach upset'],
                precautions: ['Kidney problems', 'Liver disease'],
                interactions: ['Alcohol', 'Contrast dyes']
            },
            {
                name: 'Atorvastatin',
                generic: 'Atorvastatin',
                class: 'Statin',
                uses: ['High cholesterol'],
                sideEffects: ['Muscle pain', 'Headache', 'Nausea'],
                precautions: ['Liver disease', 'Pregnancy'],
                interactions: ['Grapefruit juice', 'Certain antibiotics']
            }
        ];
    }

    bindEvents() {
        // Article filters
        const categoryFilter = document.getElementById('category-filter');
        const articleSearch = document.getElementById('article-search');

        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.currentArticleFilter = e.target.value;
                this.filterArticles();
            });
        }

        if (articleSearch) {
            articleSearch.addEventListener('input', this.debounce((e) => {
                this.currentArticleSearch = e.target.value;
                this.filterArticles();
            }, 300));
        }

        // Drug search
        const drugSearch = document.getElementById('drug-search');
        if (drugSearch) {
            drugSearch.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.searchDrugs();
                }
            });
        }
    }

    displayArticles(articlesToShow = null) {
        const articlesGrid = document.getElementById('articles-grid');
        if (!articlesGrid) return;

        const articles = articlesToShow || this.articles;

        if (articles.length === 0) {
            articlesGrid.innerHTML = `
                <div class="placeholder-state">
                    <i class="fas fa-search"></i>
                    <h3>No Articles Found</h3>
                    <p>Try adjusting your search or filters</p>
                </div>
            `;
            return;
        }

        articlesGrid.innerHTML = articles.map(article => `
            <div class="article-card" onclick="healthInfoPage.openArticle(${article.id})">
                <div class="article-image">
                    <img src="assets/images/articles/${article.image}" alt="${article.title}" 
                         onerror="this.src='assets/images/placeholder-article.jpg'">
                </div>
                <div class="article-content">
                    <span class="article-category">${this.formatCategory(article.category)}</span>
                    <h3 class="article-title">${article.title}</h3>
                    <p class="article-excerpt">${article.excerpt}</p>
                    <div class="article-meta">
                        <div class="article-author">
                            <div class="author-avatar">
                                <i class="fas fa-user"></i>
                            </div>
                            <span>${article.author}</span>
                        </div>
                        <span>${article.readTime}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    filterArticles() {
        let filtered = [...this.articles];

        // Apply category filter
        if (this.currentArticleFilter) {
            filtered = filtered.filter(article => 
                article.category === this.currentArticleFilter
            );
        }

        // Apply search filter
        if (this.currentArticleSearch) {
            const searchTerm = this.currentArticleSearch.toLowerCase();
            filtered = filtered.filter(article =>
                article.title.toLowerCase().includes(searchTerm) ||
                article.excerpt.toLowerCase().includes(searchTerm) ||
                article.author.toLowerCase().includes(searchTerm)
            );
        }

        this.displayArticles(filtered);
    }

    searchDrugs() {
        const searchInput = document.getElementById('drug-search');
        const resultsContainer = document.getElementById('drug-results');
        
        if (!searchInput || !resultsContainer) return;

        const searchTerm = searchInput.value.trim().toLowerCase();
        
        if (!searchTerm) {
            resultsContainer.innerHTML = `
                <div class="placeholder-state">
                    <i class="fas fa-pills"></i>
                    <h3>Search for Medication Information</h3>
                    <p>Enter a medication name to get detailed information about uses, side effects, and precautions.</p>
                </div>
            `;
            return;
        }

        const foundDrugs = this.drugs.filter(drug =>
            drug.name.toLowerCase().includes(searchTerm) ||
            drug.generic.toLowerCase().includes(searchTerm)
        );

        if (foundDrugs.length === 0) {
            resultsContainer.innerHTML = `
                <div class="placeholder-state">
                    <i class="fas fa-search"></i>
                    <h3>No Medications Found</h3>
                    <p>No results found for "${searchTerm}". Try searching with the generic name.</p>
                </div>
            `;
            return;
        }

        resultsContainer.innerHTML = foundDrugs.map(drug => `
            <div class="drug-result">
                <div class="drug-header">
                    <div>
                        <h3 class="drug-name">${drug.name}</h3>
                        <p class="drug-generic">Generic: ${drug.generic}</p>
                    </div>
                    <span class="drug-class">${drug.class}</span>
                </div>
                
                <div class="drug-details">
                    <div class="drug-section">
                        <h4>Uses</h4>
                        <ul>
                            ${drug.uses.map(use => `<li>${use}</li>`).join('')}
                        </ul>
                    </div>
                    
                    <div class="drug-section">
                        <h4>Common Side Effects</h4>
                        <ul>
                            ${drug.sideEffects.map(effect => `<li>${effect}</li>`).join('')}
                        </ul>
                    </div>
                    
                    <div class="drug-section">
                        <h4>Precautions</h4>
                        <ul>
                            ${drug.precautions.map(precaution => `<li>${precaution}</li>`).join('')}
                        </ul>
                    </div>
                    
                    <div class="drug-section">
                        <h4>Drug Interactions</h4>
                        <ul>
                            ${drug.interactions.map(interaction => `<li>${interaction}</li>`).join('')}
                        </ul>
                    </div>
                </div>
                
                <div class="drug-disclaimer">
                    <p class="warning">
                        <i class="fas fa-exclamation-triangle"></i>
                        This information is for educational purposes only. Always consult your healthcare provider for medical advice.
                    </p>
                </div>
            </div>
        `).join('');
    }

    // Health Tools
    openBMICalculator() {
        this.showModal('bmi-modal');
    }

    openDosageCalculator() {
        this.showNotification('Dosage Calculator will be available in the next update.', 'info');
    }

    openInteractionChecker() {
        this.showNotification('Drug Interaction Checker will be available in the next update.', 'info');
    }

    openSymptomChecker() {
        this.showNotification('Symptom Checker will be available in the next update.', 'info');
    }

    calculateBMI() {
        const heightFeet = parseInt(document.getElementById('height-feet').value) || 0;
        const heightInches = parseInt(document.getElementById('height-inches').value) || 0;
        const weightPounds = parseInt(document.getElementById('weight-pounds').value) || 0;

        if (heightFeet === 0 && heightInches === 0) {
            this.showNotification('Please enter your height.', 'warning');
            return;
        }

        if (weightPounds === 0) {
            this.showNotification('Please enter your weight.', 'warning');
            return;
        }

        // Convert to metric
        const totalInches = (heightFeet * 12) + heightInches;
        const heightMeters = totalInches * 0.0254;
        const weightKg = weightPounds * 0.453592;

        // Calculate BMI
        const bmi = weightKg / (heightMeters * heightMeters);
        const roundedBMI = Math.round(bmi * 10) / 10;

        // Determine category
        let category = '';
        let categoryClass = '';

        if (bmi < 18.5) {
            category = 'Underweight';
            categoryClass = 'underweight';
        } else if (bmi < 25) {
            category = 'Normal weight';
            categoryClass = 'normal';
        } else if (bmi < 30) {
            category = 'Overweight';
            categoryClass = 'overweight';
        } else {
            category = 'Obese';
            categoryClass = 'obese';
        }

        // Display results
        const resultsDiv = document.getElementById('bmi-results');
        const bmiValue = document.getElementById('bmi-value');
        const bmiCategory = document.getElementById('bmi-category');

        if (resultsDiv && bmiValue && bmiCategory) {
            bmiValue.textContent = roundedBMI;
            bmiCategory.textContent = category;
            bmiCategory.className = `bmi-category ${categoryClass}`;
            resultsDiv.style.display = 'block';
        }

        // Scroll to results
        resultsDiv.scrollIntoView({ behavior: 'smooth' });
    }

    openArticle(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        if (article) {
            this.showNotification(`Opening article: ${article.title}`, 'info');
            // In a real app, this would navigate to the full article page
        }
    }

    // Utility Methods
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
            
            // Bind modal close events
            this.bindModalEvents(modal);
        }
    }

    bindModalEvents(modal) {
        const closeBtn = modal.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    }

    showNotification(message, type) {
        if (window.showNotification) {
            window.showNotification(message, type);
        } else {
            alert(message);
        }
    }

    showError(message) {
        const articlesGrid = document.getElementById('articles-grid');
        if (articlesGrid) {
            articlesGrid.innerHTML = `
                <div class="error-state">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Something went wrong</h3>
                    <p>${message}</p>
                    <button class="btn btn-primary" onclick="healthInfoPage.loadArticles()">
                        Try Again
                    </button>
                </div>
            `;
        }
    }

    formatCategory(category) {
        const categoryMap = {
            'medication': 'Medication Guide',
            'wellness': 'Wellness',
            'conditions': 'Health Conditions',
            'nutrition': 'Nutrition',
            'mental-health': 'Mental Health'
        };
        return categoryMap[category] || category;
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Initialize health info page when loaded
window.addEventListener('pageLoaded', (e) => {
    if (e.detail.page === 'health-info') {
        window.healthInfoPage = new HealthInfoPage();
    }
});