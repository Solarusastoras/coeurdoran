import React, { useState, useEffect } from 'react';
import { Send, CheckCircle, X, User, Mail, Phone, Calendar, Users, FileText, Sparkles, Utensils, Loader, Plus, Minus, AlertCircle } from 'lucide-react';
import { getMenu, getImageUrl } from '../utils/api';
import './BookingForm.scss';

const PRESTATION_CONFIG = {
  "Repas Assis & Banquets": {
    hasMenu: true,
    hasBoissons: true,
  },
  "Buffets Déjeunatoires & Dînatoires": {
    hasFormule: true,
    formules: ["Formule 7 pièces (Dès 15€/pers)", "Formule 8 pièces (Dès 17€/pers)", "Formule 9 pièces (Dès 19€/pers)", "Sur mesure"],
    hasBoissons: true,
    hasPiecesSelection: true,
  },
  "Cocktails & Apéritifs": {
    hasFormule: true,
    formules: ["Formule 3 pièces (Dès 7€/pers)", "Formule 4 pièces (Dès 9€/pers)", "Formule 5 pièces (Dès 11€/pers)", "Sur mesure"],
    hasBoissons: true,
    hasPiecesSelection: true,
  },
  "Matinées & Brunchs": {
    hasFormule: true,
    formules: ["Formule Simple", "Formule Complète", "Formule Gourmande", "Formule Brunch Complet", "Sur mesure"],
    hasBoissons: true,
    hasPiecesSelection: true,
  }
};

export default function BookingForm({ prestationName = "Prestation", isOpen = false, onClose }) {
  const config = PRESTATION_CONFIG[prestationName] || {};

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    guests: '',
    formule: '',
    entree: '',
    plat: '',
    dessert: '',
    boisson: '',
    notes: ''
  });
  
  // Nouveau state pour la sélection des pièces (buffet / cocktail)
  const [buffetSelection, setBuffetSelection] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [menuItems, setMenuItems] = useState([]);
  const [isLoadingMenu, setIsLoadingMenu] = useState(true);

  useEffect(() => {
    if (isOpen) {
      const fetchMenu = async () => {
        setIsLoadingMenu(true);
        try {
          const data = await getMenu();
          setMenuItems(data);
        } catch (error) {
          console.error("Erreur chargement menu", error);
        } finally {
          setIsLoadingMenu(false);
        }
      };
      fetchMenu();
    }
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Si on change de formule, on réinitialise la sélection de pièces
    if (name === 'formule') {
      setBuffetSelection({});
    }
  };

  // Extraire le nombre de pièces de la formule (ex: "Formule 7 pièces..." -> 7)
  const getMaxPieces = () => {
    if (!formData.formule) return 0;
    const match = formData.formule.match(/(\d+)\s*pièces/i);
    if (match) return parseInt(match[1], 10);
    // Si c'est "Sur mesure" ou pas de chiffre trouvé, on ne bloque pas
    return null; 
  };

  const currentTotalPieces = Object.values(buffetSelection).reduce((acc, val) => acc + val, 0);
  const maxPieces = getMaxPieces();

  const handleUpdatePiece = (itemName, increment) => {
    setBuffetSelection(prev => {
      const currentQty = prev[itemName] || 0;
      const newQty = currentQty + increment;
      
      // Empêcher les quantités négatives
      if (newQty < 0) return prev;
      
      // Empêcher de dépasser le maxPieces (sauf si "Sur mesure")
      if (increment > 0 && maxPieces !== null && currentTotalPieces >= maxPieces) {
        return prev;
      }

      const updated = { ...prev, [itemName]: newQty };
      if (newQty === 0) delete updated[itemName];
      return updated;
    });
  };

  const VisualSelector = ({ label, icon: Icon, category, name }) => {
    // Dans l'API, la catégorie dessert est orthographiée 'desert'
    const catId = category === 'dessert' ? 'desert' : category;
    const items = menuItems.filter(item => item.category === catId);
    
    return (
      <div className="form-row">
        <label>
          <span className="label-text"><Icon size={14} /> {label}</span>
          
          {isLoadingMenu ? (
            <div className="visual-selector-loading">
              <Loader size={18} className="spin-icon" /> Chargement de la carte...
            </div>
          ) : items.length === 0 ? (
            <select name={name} value={formData[name]} onChange={handleChange}>
              <option value="">-- À définir avec le chef --</option>
            </select>
          ) : (
            <div className="visual-cards-grid">
              <div 
                className={`visual-card ${formData[name] === '' || formData[name] === 'À définir' ? 'selected' : ''}`}
                onClick={() => setFormData(prev => ({ ...prev, [name]: 'À définir' }))}
              >
                <div className="visual-card-image placeholder">
                  <Icon size={24} />
                </div>
                <div className="visual-card-content">
                  <span className="visual-card-name">À définir plus tard</span>
                </div>
              </div>
              
              {items.map(item => {
                const imgUrl = getImageUrl(item.image);
                const isSelected = formData[name] === item.name;
                return (
                  <div 
                    key={item.id} 
                    className={`visual-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => setFormData(prev => ({ ...prev, [name]: item.name }))}
                    title={item.description}
                  >
                    <div className="visual-card-image">
                      {imgUrl ? (
                        <img src={imgUrl} alt={item.name} />
                      ) : (
                        <span className="fallback">{item.name.substring(0, 2).toUpperCase()}</span>
                      )}
                    </div>
                    <div className="visual-card-content">
                      <span className="visual-card-name">{item.name}</span>
                    </div>
                    {isSelected && <CheckCircle size={16} className="selected-icon" />}
                  </div>
                );
              })}
            </div>
          )}
        </label>
      </div>
    );
  };

  const PiecesSelector = () => {
    // Pour les buffets/cocktails, on affiche généralement les entrées, plats et desserts
    const validCategories = [
      { id: 'entree', label: 'Entrées & Mises en bouche' },
      { id: 'plat', label: 'Plats & Garnitures' },
      { id: 'desert', label: 'Desserts & Douceurs' }
    ];

    if (isLoadingMenu) {
      return (
        <div className="visual-selector-loading">
          <Loader size={18} className="spin-icon" /> Chargement des pièces...
        </div>
      );
    }

    const hasAnyItems = menuItems.some(item => validCategories.map(c => c.id).includes(item.category));
    if (!hasAnyItems) return null;

    const isLocked = !formData.formule && config.hasFormule;
    const isMaxReached = maxPieces !== null && currentTotalPieces >= maxPieces;

    return (
      <div className={`form-row pieces-selector-wrapper ${isLocked ? 'locked' : ''}`}>
        <div className="pieces-header">
          <span className="label-text"><Utensils size={14} /> Composez votre sélection</span>
          {!isLocked && maxPieces !== null && (
            <div className={`pieces-counter ${currentTotalPieces === maxPieces ? 'completed' : ''}`}>
              Pièces sélectionnées : <strong>{currentTotalPieces} / {maxPieces}</strong>
            </div>
          )}
        </div>

        {isLocked && (
          <div className="lock-message">
            Veuillez d'abord sélectionner une formule ci-dessus pour débloquer le choix des pièces.
          </div>
        )}

        <div className="pieces-categories" style={{ opacity: isLocked ? 0.5 : 1, pointerEvents: isLocked ? 'none' : 'auto' }}>
          {validCategories.map(cat => {
            const catItems = menuItems.filter(item => item.category === cat.id);
            if (catItems.length === 0) return null;

            return (
              <div key={cat.id} className="pieces-category-group">
                <h4 className="category-subtitle">{cat.label}</h4>
                <div className="visual-cards-grid">
                  {catItems.map(item => {
                    const imgUrl = getImageUrl(item.image);
                    const qty = buffetSelection[item.name] || 0;
                    return (
                      <div 
                        key={item.id} 
                        className={`visual-card piece-card ${qty > 0 ? 'selected' : ''}`}
                        title={item.description}
                      >
                        <div className="visual-card-image">
                          {imgUrl ? (
                            <img src={imgUrl} alt={item.name} />
                          ) : (
                            <span className="fallback">{item.name.substring(0, 2).toUpperCase()}</span>
                          )}
                        </div>
                        <div className="visual-card-content">
                          <span className="visual-card-name">{item.name}</span>
                        </div>
                        
                        <div className="piece-controls">
                          <button 
                            type="button" 
                            className="qty-btn minus" 
                            onClick={() => handleUpdatePiece(item.name, -1)}
                            disabled={qty === 0 || isLocked}
                          >
                            <Minus size={14} />
                          </button>
                          <span className="qty-value">{qty}</span>
                          <button 
                            type="button" 
                            className="qty-btn plus" 
                            onClick={() => handleUpdatePiece(item.name, 1)}
                            disabled={(isMaxReached && qty >= 0) || isLocked}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Vérification de la sélection des pièces pour les buffets/cocktails
    if (config.hasPiecesSelection && maxPieces !== null && currentTotalPieces < maxPieces && currentTotalPieces > 0) {
      alert(`Veuillez sélectionner exactement ${maxPieces} pièces (il vous en manque ${maxPieces - currentTotalPieces}).`);
      return;
    }

    // Format des choix
    let choixDetails = "";
    if (config.hasFormule && formData.formule) choixDetails += `Formule choisie: ${formData.formule}\n`;
    
    // Format des pièces sélectionnées
    if (config.hasPiecesSelection && Object.keys(buffetSelection).length > 0) {
      choixDetails += `\nPièces sélectionnées (${currentTotalPieces} au total):\n`;
      Object.entries(buffetSelection).forEach(([name, qty]) => {
        choixDetails += `- ${qty}x ${name}\n`;
      });
      choixDetails += `\n`;
    }

    if (config.hasMenu) {
      if (formData.entree) choixDetails += `Entrée: ${formData.entree}\n`;
      if (formData.plat) choixDetails += `Plat: ${formData.plat}\n`;
      if (formData.dessert) choixDetails += `Dessert: ${formData.dessert}\n`;
    }
    if (formData.boisson) choixDetails += `Boissons: ${formData.boisson}\n`;
    choixDetails += `Remarques: ${formData.notes || "Aucune"}`;

    // 1. Ajouter la demande dans la TodoList locale (pour l'admin)
    const taskText = `Demande de devis (${prestationName}) - ${formData.name} (${formData.phone} / ${formData.email}). Date: ${formData.date}, Convives: ${formData.guests}. Détails: ${choixDetails}`;
    
    const newTask = {
      id: Date.now().toString(),
      text: taskText,
      taken: false,
      createdAt: new Date().toISOString()
    };
    
    const stored = localStorage.getItem('coeurdoran_todo_list');
    let tasks = [];
    if (stored) {
      try {
        tasks = JSON.parse(stored);
      } catch (e) {}
    }
    tasks = [newTask, ...tasks];
    localStorage.setItem('coeurdoran_todo_list', JSON.stringify(tasks));

    // 2. Préparer l'email mailto
    const adminEmail = "contact@coeurdoran.fr"; // Email par défaut
    const subject = `Demande de devis - ${prestationName} - ${formData.name}`;
    const body = `Bonjour,

Je souhaite réaliser une demande de devis pour la prestation : ${prestationName}.

Voici mes informations :
- Nom / Prénom : ${formData.name}
- Email : ${formData.email}
- Téléphone : ${formData.phone}
- Date souhaitée de l'événement : ${formData.date}
- Nombre de convives estimé : ${formData.guests}

Mes choix de produits & Boissons :
${choixDetails}

Merci par avance,
Cordialement,
${formData.name}
`;

    // 3. Ouvrir le mailto
    window.location.href = `mailto:${adminEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    // 4. Afficher le message de succès
    setIsSubmitted(true);
    
    // Reset du formulaire après quelques secondes
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({
        name: '', email: '', phone: '', date: '', guests: '', formule: '', entree: '', plat: '', dessert: '', boisson: '', notes: ''
      });
      setBuffetSelection({});
      if (onClose) onClose();
    }, 5000);
  };

  if (!isOpen) return null;

  if (isSubmitted) {
    return (
      <div className="booking-modal-overlay" onClick={onClose}>
        <div className="booking-form-container success-state" onClick={e => e.stopPropagation()}>
          <button className="modal-close-btn" onClick={onClose} aria-label="Fermer">
            <X size={24} />
          </button>
          <CheckCircle size={48} className="success-icon" />
          <h3 className="prestation-title">Demande préparée !</h3>
          <p>Votre demande a bien été enregistrée et votre messagerie devrait s'ouvrir pour finaliser l'envoi de l'email.<br/>Si rien ne se passe, veuillez nous contacter directement à <strong>contact@coeurdoran.fr</strong>.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-modal-overlay" onClick={onClose}>
      <div className="booking-form-container" id="booking-form" onClick={e => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose} aria-label="Fermer">
          <X size={24} />
        </button>
        
        <div className="booking-form-header">
          <div className="prestation-badge">
            <Sparkles size={16} />
            <span>Demande de devis</span>
          </div>
          <h3 className="prestation-title">{prestationName}</h3>
          <div className="royal-separator">⚜ ۞ ⚜</div>
          <p>Remplissez ce formulaire pour nous faire part de vos besoins. Nous vous recontacterons très vite pour affiner votre demande.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="booking-form">
          <div className="form-section-title">Vos Coordonnées</div>
          <div className="form-row split">
            <label>
              <span className="label-text"><User size={14} /> Nom & Prénom *</span>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="Ex: Jean Dupont" />
            </label>
            <label>
              <span className="label-text"><Phone size={14} /> Téléphone *</span>
              <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required placeholder="Ex: 06 12 34 56 78" />
            </label>
          </div>
          
          <div className="form-row split">
            <label>
              <span className="label-text"><Mail size={14} /> Adresse Email *</span>
              <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="Ex: contact@email.com" />
            </label>
          </div>
          
          <div className="form-separator"></div>
          <div className="form-section-title">Détails de l'Événement</div>

          <div className="form-row split">
            <label>
              <span className="label-text"><Calendar size={14} /> Date souhaitée</span>
              <input type="date" name="date" value={formData.date} onChange={handleChange} />
            </label>
            <label>
              <span className="label-text"><Users size={14} /> Nombre de convives</span>
              <input type="number" name="guests" value={formData.guests} onChange={handleChange} placeholder="Ex: 50" min="1" />
            </label>
          </div>

          <div className="form-separator"></div>
          <div className="form-section-title">Vos Choix</div>

          {config.hasFormule && (
            <div className="form-row">
              <label>
                <span className="label-text"><Sparkles size={14} /> Formule souhaitée *</span>
                <select name="formule" value={formData.formule} onChange={handleChange} required>
                  <option value="">-- Sélectionnez une formule --</option>
                  {config.formules.map((f, i) => <option key={i} value={f}>{f}</option>)}
                </select>
              </label>
            </div>
          )}

          {config.hasPiecesSelection && (
            <PiecesSelector />
          )}

          {config.hasMenu && (
            <>
              <VisualSelector label="Entrée souhaitée" icon={Utensils} category="entree" name="entree" />
              <VisualSelector label="Plat principal" icon={Utensils} category="plat" name="plat" />
              <VisualSelector label="Dessert" icon={Utensils} category="dessert" name="dessert" />
            </>
          )}

          {config.hasBoissons && (
            <VisualSelector label="Boissons souhaitées" icon={Utensils} category="boisson" name="boisson" />
          )}

          <div className="form-row">
            <label>
              <span className="label-text"><FileText size={14} /> Remarques ou demandes spécifiques</span>
              <textarea 
                name="notes" 
                value={formData.notes} 
                onChange={handleChange} 
                rows={3}
                placeholder="Allergies, régime végétarien, détails sur vos choix..."
              />
            </label>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary btn-submit-elegant">
              <span>Préparer mon Email de Devis</span>
              <Send size={18} />
            </button>
            <span className="submit-help">Cette action ouvrira votre messagerie pour envoyer la demande.</span>
          </div>
        </form>
      </div>
    </div>
  );
}
