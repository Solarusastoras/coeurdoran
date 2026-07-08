import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChefHat, BookOpen, Settings2, Sparkles, BookHeart, Utensils, Wine, Coffee, Flame, ChevronDown, CheckSquare } from 'lucide-react';
import './Header.scss';

export default function Header({ isAdmin }) {
  const location = useLocation();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const isCateringActive = ['/repas-assis', '/buffet', '/cocktail', '/brunch', '/ateliers'].some(
    (path) => location.pathname === path
  );

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest('.nav-dropdown-wrapper')) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const handleDropdownClick = (e) => {
    if (window.innerWidth <= 768) {
      e.preventDefault();
      setIsDropdownOpen(!isDropdownOpen);
    }
  };

  const handleItemClick = () => {
    setIsDropdownOpen(false);
  };

  return (
    <header className="header">
      <div className="header-container">
        <NavLink to="/" className="header-logo" style={{ textDecoration: 'none' }} aria-label="Accueil - Traiteur Cœur d'Oran">
          <img src="/logo192.png" alt="Logo Traiteur Cœur d’Oran" className="header-logo-img" />
          <div className="logo-text">
            <h2> Cœur d’<span className="underlined-o">o</span>ran</h2>
            <span className="logo-subtitle">Traiteur • Spécialités Algériennes • Bordeaux / Nouvelle Aquitaine</span>
          </div>
        </NavLink>

        <nav className="header-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            aria-label="La Carte"
          >
            <Sparkles size={18} />
            <span className="nav-text" data-short="Carte">La Carte</span>
          </NavLink>

          <div className={`nav-dropdown-wrapper ${isDropdownOpen ? 'mobile-open' : ''}`}>
            <NavLink
              to="/repas-assis"
              onClick={handleDropdownClick}
              className={`nav-link dropdown-trigger ${isCateringActive ? 'active' : ''}`}
              aria-label="Formules Traiteur"
            >
              <Utensils size={18} />
              <span className="nav-text" data-short="Traiteur">Formules Traiteur</span>
              <ChevronDown size={14} className="dropdown-chevron" />
            </NavLink>
            <div className="dropdown-menu">
              <NavLink to="/repas-assis" onClick={handleItemClick} className="dropdown-item" aria-label="Formule Repas Assis">
                <Utensils size={16} />
                <span>Repas Assis</span>
              </NavLink>
              <NavLink to="/buffet" onClick={handleItemClick} className="dropdown-item" aria-label="Formule Buffets">
                <ChefHat size={16} />
                <span>Buffets</span>
              </NavLink>
              <NavLink to="/cocktail" onClick={handleItemClick} className="dropdown-item" aria-label="Formule Cocktails">
                <Wine size={16} />
                <span>Cocktails</span>
              </NavLink>
              <NavLink to="/brunch" onClick={handleItemClick} className="dropdown-item" aria-label="Formule Matinées et Brunchs">
                <Coffee size={16} />
                <span>Matinées & Brunchs</span>
              </NavLink>
              <NavLink to="/ateliers" onClick={handleItemClick} className="dropdown-item" aria-label="Ateliers Culinaires">
                <Flame size={16} />
                <span>Ateliers Culinaires</span>
              </NavLink>
            </div>
          </div>

          <NavLink
            to="/histoire"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            aria-label="Mon Histoire"
          >
            <BookHeart size={18} />
            <span className="nav-text" data-short="Histoire">Mon Histoire</span>
          </NavLink>

          {isAdmin && (
            <>
              <NavLink
                to="/taches"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                aria-label="Tâches"
              >
                <CheckSquare size={18} />
                <span className="nav-text" data-short="Tâches">Tâches</span>
              </NavLink>
              <NavLink
                to="/booklet"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                aria-label="Créer un Fascicule"
              >
                <BookOpen size={18} />
                <span className="nav-text" data-short="Fascicule">Créer un Fascicule</span>
              </NavLink>
            </>
          )}

          <NavLink
            to="/admin"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            aria-label={isAdmin ? 'Admin (Connecté)' : 'Espace Admin'}
            onClick={(e) => {
              if (!isAdmin) {
                const confirmed = window.confirm("⚠️ Cette partie est réservée à l'administrateur.\n\nPas de souci, vous pouvez retourner au site en cliquant sur « Annuler ».\n\nMerci d'avance pour votre compréhension et bonne navigation.");
                if (!confirmed) {
                  e.preventDefault();
                }
              }
            }}
          >
            {isAdmin ? <Settings2 size={18} /> : <span style={{ fontSize: '20px' }} role="img" aria-label="Espace Admin">👩‍🍳</span>}
            <span className="nav-text" data-short="Admin">{isAdmin ? 'Admin' : ''}</span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
