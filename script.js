/**
 * DSQI Calculator - MVC Implementation
 * * Credits:
 * - DSQI Logic & Model: Abdullah
 * - Calculator UI & Reset: Derek
 * - Start Page UI: Ramzi
 * - Results UI: Eman
 * - Controller: Sabri
 */

// --- MODEL: Data & Logic ---
const Model = {
    data: {
        s: [0, 0, 0, 0, 0, 0, 0], // S1 through S7
        d1: 0,
        weights: [0, 0, 0, 0, 0, 0], // W1 through W6
    },

    setSValue(index, value) {
        this.data.s[index] = parseFloat(value) || 0;
    },

    setD1(isChecked) {
        this.data.d1 = isChecked ? 1 : 0;
    },

    setWeight(index, value) {
        this.data.weights[index] = parseFloat(value) || 0;
    },

    setEqualWeights() {
        // Sets weights to ~16.67%
        this.data.weights = [16.67, 16.67, 16.67, 16.67, 16.67, 16.65]; 
        return this.data.weights;
    },

    validate() {
        const errors = {};
        const s = this.data.s;
        
        if (s[0] <= 0) errors['s1'] = "S1 must be greater than 0.";
        if (s[1] > s[0]) errors['s2'] = "S2 cannot be greater than S1.";
        if (s[2] > s[0]) errors['s3'] = "S3 cannot be greater than S1.";
        if (s[6] > s[0]) errors['s7'] = "S7 cannot be greater than S1.";

        if (s[3] <= 0 && (s[4] > 0 || s[5] > 0)) errors['s4'] = "S4 required if S5 or S6 are present.";
        if (s[3] > 0) {
            if (s[4] > s[3]) errors['s5'] = "S5 cannot be greater than S4.";
            if (s[5] > s[3]) errors['s6'] = "S6 cannot be greater than S4.";
        }

        const totalWeight = this.data.weights.reduce((a, b) => a + b, 0);
        if (Math.abs(totalWeight - 100) > 0.1) {
            errors['weights'] = `Weights sum to ${totalWeight.toFixed(2)}%. Must be 100%.`;
        }

        return { isValid: Object.keys(errors).length === 0, errors };
    },

    calculateDSQI() {
        const s = this.data.s;
        const w = this.data.weights.map(val => val / 100);
        
        // Calculate Intermediate D values (0 to 1)
        let d2 = s[0] > 0 ? 1 - (s[1] / s[0]) : 0;
        let d3 = s[0] > 0 ? 1 - (s[2] / s[0]) : 0;
        let d4 = s[3] > 0 ? 1 - (s[4] / s[3]) : 1; 
        let d5 = s[3] > 0 ? 1 - (s[5] / s[3]) : 1;
        let d6 = s[0] > 0 ? 1 - (s[6] / s[0]) : 0;

        const dValues = [this.data.d1, d2, d3, d4, d5, d6].map(v => Math.max(0, v));

        let score = 0;
        for (let i = 0; i < 6; i++) {
            score += w[i] * dValues[i];
        }

        return score;
    },

    getRating(score) {
        if (score < 0.5) return "Poor Design";
        if (score < 0.75) return "Good Design";
        return "Excellent Design"; 
    }
};

// --- VIEW: UI Updates ---
const View = {
    pages: {
        start: document.getElementById('start-page'),
        calculator: document.getElementById('calculator-page')
    },
    inputs: {
        s: ['s1', 's2', 's3', 's4', 's5', 's6', 's7'].map(id => document.getElementById(id)),
        d1: document.getElementById('d1_check'),
        w: ['w1', 'w2', 'w3', 'w4', 'w5', 'w6'].map(id => document.getElementById(id))
    },
    displays: {
        score: document.getElementById('lblScore'),
        rating: document.getElementById('lblRating'),
        resultsPanel: document.getElementById('results-panel'),
        totalWeight: document.getElementById('total-weight-val')
    },
    buttons: {
        start: document.getElementById('btnStart'),
        calculate: document.getElementById('btnCalculate'),
        reset: document.getElementById('btnReset'),
        equalWeights: document.getElementById('btnEqualWeights'),
        newAssessment: document.getElementById('btnNewAssessment')
    },

    showCalculator() {
        this.pages.start.classList.add('hidden');
        this.pages.calculator.classList.remove('hidden');
    },

    showStartPage() {
        this.pages.calculator.classList.add('hidden');
        this.pages.start.classList.remove('hidden');
        this.resetUI();
    },

    getInputs() {
        return {
            s: this.inputs.s.map(inp => inp.value),
            d1: this.inputs.d1.checked,
            w: this.inputs.w.map(inp => inp.value)
        };
    },

    setWeights(weightsArray) {
        this.inputs.w.forEach((inp, idx) => {
            inp.value = weightsArray[idx];
        });
        this.updateTotalWeight();
    },

    updateTotalWeight() {
        const total = this.inputs.w.reduce((sum, inp) => sum + (parseFloat(inp.value) || 0), 0);
        this.displays.totalWeight.textContent = total.toFixed(2);
    },

    clearErrors() {
        document.querySelectorAll('.error-msg').forEach(el => {
            el.textContent = '';
            el.style.display = 'none';
        });
        this.inputs.s.forEach(inp => inp.style.borderColor = '#ccc');
        this.inputs.w.forEach(inp => inp.style.borderColor = '#ccc');
    },

    showErrors(errors) {
        for (const [key, msg] of Object.entries(errors)) {
            let elementId = (key === 'weights') ? 'err-weights' : `err-${key}`;
            const errorEl = document.getElementById(elementId);
            if (errorEl) {
                errorEl.textContent = msg;
                errorEl.style.display = 'inline';
            }
            const inputEl = document.getElementById(key);
            if (inputEl) inputEl.style.borderColor = 'var(--error-color)';
        }
    },

    showResults(score, rating) {
        this.displays.score.textContent = score.toFixed(4);
        this.displays.rating.textContent = rating;
        this.displays.resultsPanel.classList.remove('hidden');
        // Scroll to results
        this.displays.resultsPanel.scrollIntoView({ behavior: 'smooth' });
    },

    resetUI() {
        document.getElementById('dsqiForm').reset();
        this.inputs.w.forEach(inp => inp.value = '');
        this.clearErrors();
        this.displays.resultsPanel.classList.add('hidden');
        this.updateTotalWeight();
    }
};

// --- CONTROLLER: Logic Glue ---
const Controller = {
    init() {
        // Start Page
        View.buttons.start.addEventListener('click', () => View.showCalculator());

        // Calculator
        View.buttons.calculate.addEventListener('click', () => this.handleCalculate());
        View.buttons.reset.addEventListener('click', () => this.handleReset());
        View.buttons.equalWeights.addEventListener('click', () => this.handleEqualWeights());
        
        // Results
        View.buttons.newAssessment.addEventListener('click', () => {
             this.handleReset();
             View.showStartPage();
        });

        // Real-time weight total
        View.inputs.w.forEach(inp => {
            inp.addEventListener('input', () => View.updateTotalWeight());
        });
    },

    handleEqualWeights() {
        const newWeights = Model.setEqualWeights();
        View.setWeights(newWeights);
    },

    handleCalculate() {
        View.clearErrors();
        const inputs = View.getInputs();

        inputs.s.forEach((val, i) => Model.setSValue(i, val));
        Model.setD1(inputs.d1);
        inputs.w.forEach((val, i) => Model.setWeight(i, val));

        const validation = Model.validate();
        if (!validation.isValid) {
            View.showErrors(validation.errors);
            return;
        }

        const score = Model.calculateDSQI();
        const rating = Model.getRating(score);
        View.showResults(score, rating);
    },

    handleReset() {
        View.resetUI();
        Model.data.s = [0,0,0,0,0,0,0];
        Model.data.weights = [0,0,0,0,0,0];
        Model.data.d1 = 0;
    }
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    Controller.init();
});