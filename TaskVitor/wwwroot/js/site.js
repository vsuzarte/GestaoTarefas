// TaskVitor - Modern UI Enhancements
// ====================================

document.addEventListener('DOMContentLoaded', function() {
    initializeModernUI();
});

function initializeModernUI() {
    // Smooth scroll para links internos
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href && href !== '#' && href.length > 1) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });

    // Auto-focus no primeiro input de formulários
    const firstInput = document.querySelector('form input:not([type="hidden"]):not([readonly])');
    if (firstInput) {
        setTimeout(() => firstInput.focus(), 100);
    }

    // Loading states para formulários
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function() {
            const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
            if (submitBtn) {
                submitBtn.classList.add('loading');
                submitBtn.disabled = true;
                
                // Adiciona spinner
                const originalText = submitBtn.textContent;
                submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>' + originalText;
            }
        });
    });

    // Hover effects para cards
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-4px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });

    // Animação de entrada para elementos
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observa cards e elementos principais
    document.querySelectorAll('.card, .dashboard-title, .table').forEach(el => {
        observer.observe(el);
    });

    // Melhorias no dropdown
    const dropdowns = document.querySelectorAll('.dropdown-toggle');
    dropdowns.forEach(dropdown => {
        dropdown.addEventListener('click', function() {
            const icon = this.querySelector('i');
            if (icon) {
                setTimeout(() => {
                    icon.style.transform = this.classList.contains('show') ? 
                        'rotate(180deg)' : 'rotate(0deg)';
                }, 50);
            }
        });
    });

    // Tooltip automation para elementos truncados
    const textElements = document.querySelectorAll('.card-title, .table td');
    textElements.forEach(el => {
        if (el.scrollWidth > el.clientWidth) {
            el.setAttribute('title', el.textContent);
        }
    });

    // Theme transition smooth
    document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
    
    // Keyboard navigation improvements
    document.addEventListener('keydown', function(e) {
        // ESC para fechar modais
        if (e.key === 'Escape') {
            const openModal = document.querySelector('.modal.show');
            if (openModal) {
                const modalInstance = bootstrap.Modal.getInstance(openModal);
                if (modalInstance) modalInstance.hide();
            }
        }
    });

    // Auto-save para formulários (se tiver localStorage)
    if (typeof(Storage) !== "undefined") {
        const formInputs = document.querySelectorAll('form input, form textarea, form select');
        formInputs.forEach(input => {
            const storageKey = `taskVitor_${input.name || input.id}`;
            
            // Carrega valor salvo
            const savedValue = localStorage.getItem(storageKey);
            if (savedValue && !input.value) {
                input.value = savedValue;
            }
            
            // Salva ao digitar (com debounce)
            let timeout;
            input.addEventListener('input', function() {
                clearTimeout(timeout);
                timeout = setTimeout(() => {
                    if (this.value) {
                        localStorage.setItem(storageKey, this.value);
                    } else {
                        localStorage.removeItem(storageKey);
                    }
                }, 1000);
            });
        });
        
        // Limpa localStorage ao submeter formulário
        forms.forEach(form => {
            form.addEventListener('submit', function() {
                const inputs = this.querySelectorAll('input, textarea, select');
                inputs.forEach(input => {
                    const storageKey = `taskVitor_${input.name || input.id}`;
                    localStorage.removeItem(storageKey);
                });
            });
        });
    }
}

// Utility functions
function showToast(message, type = 'info') {
    // Cria um toast notification simples
    const toast = document.createElement('div');
    toast.className = `alert alert-${type} position-fixed`;
    toast.style.cssText = `
        top: 20px; right: 20px; z-index: 9999; 
        min-width: 300px; animation: slideInRight 0.3s ease;
    `;
    toast.innerHTML = `
        <div class="d-flex align-items-center">
            <span class="me-auto">${message}</span>
            <button type="button" class="btn-close" onclick="this.parentElement.parentElement.remove()"></button>
        </div>
    `;
    
    document.body.appendChild(toast);
    
    // Remove automaticamente após 5 segundos
    setTimeout(() => {
        if (toast.parentElement) {
            toast.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }
    }, 5000);
}

function addLoadingState(element) {
    element.classList.add('loading');
    element.style.pointerEvents = 'none';
}

function removeLoadingState(element) {
    element.classList.remove('loading');
    element.style.pointerEvents = '';
}

// CSS animations via JavaScript
// ===== Filtros em Tempo Real para Cadastros =====
function initializeFilters() {
    const nameInput = document.getElementById('nome');
    const statusSelect = document.getElementById('status');
    
    if (nameInput) {
        nameInput.addEventListener('input', debounce(filterCards, 300));
    }
    
    if (statusSelect) {
        statusSelect.addEventListener('change', filterCards);
    }
}

function debounce(func, wait) {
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

function filterCards() {
    const nameFilter = document.getElementById('nome')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('status')?.value || '';
    
    const cards = document.querySelectorAll('.cliente-card, .projeto-card, .responsavel-card');
    let visibleCount = 0;
    
    cards.forEach(card => {
        const cardName = card.dataset.nome || '';
        const cardContainer = card.parentElement;
        
        let showCard = true;
        
        // Filtro por nome
        if (nameFilter && !cardName.includes(nameFilter)) {
            showCard = false;
        }
        
        // TODO: Implementar filtro de status quando houver o campo no modelo
        // if (statusFilter && cardStatus !== statusFilter) {
        //     showCard = false;
        // }
        
        if (showCard) {
            cardContainer.style.display = '';
            card.style.animation = 'fadeIn 0.3s ease';
            visibleCount++;
        } else {
            cardContainer.style.display = 'none';
        }
    });
    
    // Mostra/esconde mensagem de "nenhum resultado"
    updateEmptyState(visibleCount);
}

function updateEmptyState(visibleCount) {
    let emptyState = document.querySelector('.empty-state-filter');
    const originalEmptyState = document.querySelector('.empty-state');
    
    if (visibleCount === 0) {
        if (!emptyState) {
            emptyState = document.createElement('div');
            emptyState.className = 'empty-state empty-state-filter col-12';
            emptyState.innerHTML = `
                <div class="text-center py-5">
                    <i class="bi bi-search display-1 text-muted"></i>
                    <h4 class="text-muted">Nenhum resultado encontrado</h4>
                    <p class="text-muted">Tente ajustar os filtros ou limpar a busca.</p>
                    <button class="btn btn-secondary" onclick="clearFilters()">
                        <i class="bi bi-x-circle me-2"></i>Limpar Filtros
                    </button>
                </div>
            `;
            
            const grid = document.querySelector('.row.g-4');
            if (grid) grid.appendChild(emptyState);
        }
        
        if (originalEmptyState) originalEmptyState.style.display = 'none';
        emptyState.style.display = 'block';
    } else {
        if (emptyState) emptyState.style.display = 'none';
        if (originalEmptyState && document.querySelectorAll('.cliente-card, .projeto-card, .responsavel-card').length === 0) {
            originalEmptyState.style.display = 'block';
        }
    }
}

function clearFilters() {
    const nameInput = document.getElementById('nome');
    const statusSelect = document.getElementById('status');
    
    if (nameInput) nameInput.value = '';
    if (statusSelect) statusSelect.value = '';
    
    filterCards();
}

// Função para toggle de status (placeholder para implementação futura)
function toggleStatus(id, newStatus) {
    console.log(`Toggle status for ID ${id} to ${newStatus}`);
    // TODO: Implementar chamada AJAX para alterar status
    showToast(`Status será alterado em breve (ID: ${id})`, 'info');
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .filter-highlight {
        background: rgba(59, 130, 246, 0.1);
        border-color: var(--accent-blue) !important;
        transform: scale(1.02);
        transition: all 0.3s ease;
    }
`;
document.head.appendChild(style);

// Inicializa filtros quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', function() {
    initializeFilters();
});
