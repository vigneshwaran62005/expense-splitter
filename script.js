
// State
let participants = [];
let expenses = [];

// DOM Elements
const nameInput = document.getElementById('participant-name');
const addParticipantBtn = document.getElementById('add-participant-btn');
const participantsList = document.getElementById('participants-list');
const payerSelect = document.getElementById('expense-payer');
const addExpenseBtn = document.getElementById('add-expense-btn');
const expenseDesc = document.getElementById('expense-desc');
const expenseAmount = document.getElementById('expense-amount');
const expenseList = document.getElementById('expense-list');
const settlementResults = document.getElementById('settlement-results');
const resetBtn = document.getElementById('reset-btn');

// --- Functions ---

function addParticipant() {
    const name = nameInput.value.trim();
    if (!name) return;
    
    if (participants.includes(name)) {
        alert('Participant already exists!');
        return;
    }

    participants.push(name);
    nameInput.value = '';
    renderParticipants();
    updatePayerSelect();
    calculateSettlements(); // Recalculate (though usually 0 change if no expenses)
}

function removeParticipant(name) {
    // Check if involved in expenses
    const involved = expenses.some(exp => exp.payer === name); // Simplified check
    if (involved) {
        alert('Cannot remove participant who has already paid for expenses. Reset first.');
        return;
    }
    
    participants = participants.filter(p => p !== name);
    renderParticipants();
    updatePayerSelect();
    calculateSettlements();
}

function renderParticipants() {
    participantsList.innerHTML = '';
    
    if (participants.length === 0) {
        participantsList.innerHTML = '<p class="empty-state">No participants yet.</p>';
        addExpenseBtn.disabled = true;
        return;
    }
    
    addExpenseBtn.disabled = false;

    participants.forEach(name => {
        const tag = document.createElement('div');
        tag.className = 'participant-tag';
        tag.innerHTML = `
            <span>${name}</span>
            <span class="delete-tag" onclick="removeParticipant('${name}')">&times;</span>
        `;
        participantsList.appendChild(tag);
    });
}

function updatePayerSelect() {
    payerSelect.innerHTML = '<option value="" disabled selected>Select Payer</option>';
    participants.forEach(name => {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        payerSelect.appendChild(option);
    });
}

function addExpense() {
    const desc = expenseDesc.value.trim();
    const amount = parseFloat(expenseAmount.value);
    const payer = payerSelect.value;

    if (!desc || isNaN(amount) || amount <= 0 || !payer) {
        alert('Please fill out all fields correctly.');
        return;
    }

    const expense = {
        id: Date.now(),
        desc,
        amount,
        payer,
        date: new Date().toLocaleDateString()
    };

    expenses.push(expense);
    
    // Reset form
    expenseDesc.value = '';
    expenseAmount.value = '';
    payerSelect.value = '';

    renderExpenses();
    calculateSettlements();
}

function renderExpenses() {
    expenseList.innerHTML = '';
    if (expenses.length === 0) {
        expenseList.innerHTML = '<li class="empty-state-list">No expenses recorded.</li>';
        return;
    }

    expenses.forEach(exp => {
        const li = document.createElement('li');
        li.className = 'expense-item';
        li.innerHTML = `
            <div class="expense-info">
                <strong>${exp.desc}</strong>
                <span>Paid by ${exp.payer} • ${exp.date}</span>
            </div>
            <div class="expense-amount">$${exp.amount.toFixed(2)}</div>
        `;
        expenseList.appendChild(li);
    });
}

/*
  Simplified Debt Settlement Algorithm
  1. Calculate net balance for each person (Paid - Fair Share).
  2. Separate into debtors (negative balance) and creditors (positive balance).
  3. Match them greedily.
*/
function calculateSettlements() {
    settlementResults.innerHTML = '';

    if (participants.length < 2 || expenses.length === 0) {
        settlementResults.innerHTML = '<p class="empty-state-text">Add detailed expenses to see who owes whom.</p>';
        return;
    }

    const balances = {};
    participants.forEach(p => balances[p] = 0);

    expenses.forEach(exp => {
        const share = exp.amount / participants.length;
        participants.forEach(p => {
            if (p === exp.payer) {
                balances[p] += (exp.amount - share);
            } else {
                balances[p] -= share;
            }
        });
    });

    // Formatting balances for logging or complex interactions not needed, just solving logic
    // Separate into two lists
    let debtors = [];
    let creditors = [];

    for (const [person, amount] of Object.entries(balances)) {
        // Use a small epsilon for float precision issues
        if (amount < -0.01) debtors.push({ person, amount });
        else if (amount > 0.01) creditors.push({ person, amount });
    }

    debtors.sort((a, b) => a.amount - b.amount); // Ascending (most negative first)
    creditors.sort((a, b) => b.amount - a.amount); // Descending (most positive first)

    let html = '';
    let i = 0; // index for debtors
    let j = 0; // index for creditors

    while (i < debtors.length && j < creditors.length) {
        let debtor = debtors[i];
        let creditor = creditors[j];
        
        let amount = Math.min(Math.abs(debtor.amount), creditor.amount);
        
        // Round to 2 decimals
        amount = Math.round(amount * 100) / 100;

        if (amount > 0) {
            html += `
                <div class="settlement-item">
                    <strong>${debtor.person}</strong> owes <strong>${creditor.person}</strong> $${amount.toFixed(2)}
                </div>
            `;
        }

        // Update remaining balances
        debtor.amount += amount;
        creditor.amount -= amount;

        // Move to next if settled (approximate float check)
        if (Math.abs(debtor.amount) < 0.01) i++;
        if (creditor.amount < 0.01) j++;
    }

    if (html === '') {
        settlementResults.innerHTML = '<p class="empty-state-text">Everyone is even!</p>';
    } else {
        settlementResults.innerHTML = html;
    }
}

function resetAll() {
    if (confirm('Are you sure you want to reset everything?')) {
        participants = [];
        expenses = [];
        nameInput.value = '';
        expenseDesc.value = '';
        expenseAmount.value = '';
        renderParticipants();
        renderExpenses();
        calculateSettlements();
    }
}

// --- Event Listeners ---

addParticipantBtn.addEventListener('click', addParticipant);

nameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addParticipant();
});

addExpenseBtn.addEventListener('click', addExpense);

resetBtn.addEventListener('click', resetAll);

// Initial Render
renderParticipants();

