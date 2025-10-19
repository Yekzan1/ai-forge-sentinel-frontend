import React, { useState, useMemo, useCallback, useEffect } from 'react';

// Chargement de Tailwind CSS via un script pour l'environnement de démo
// <script src="https://cdn.tailwindcss.com"></script> est supposé chargé.

// Mappage de la gravité à une valeur numérique pour le tri
const GRAVITE_ORDER = { 'Critique': 4, 'Élevée': 3, 'Modérée': 2, 'Faible': 1 };

// --- Données Initiales Simulées ---
const initialAlerts = [
  { id: 1, type: 'Vidéo/Deepfake', gravite: 'Critique', score: 94.20, origine: 'GAN/Diffusion de Haute Fidélité', custodyHash: 'a1b2c3d4e5f6g7h8a1b2c3d4e5f6g7h8',
    indicesXAI: {
      Mesure_Spectrale_Variance: '0.0450',
      Description_Anomalie: 'Faible variance (Lissage IA), indice de Steganalyse élevé.',
      Seuil_Critique_Simule: 'Hors de (0.2, 1.8)',
      Type_Analyse: 'Analyse Forensique Média',
      Source_IP: '192.168.1.42',
    }
  },
  { id: 2, type: 'Texte/Document', gravite: 'Élevée', score: 78.50, origine: 'LLM Avancé (Type GPT-4)', custodyHash: 'b8c7d6e5f4g3h2i1b8c7d6e5f4g3h2i1',
    indicesXAI: {
      Burstiness_Simule: '0.8500 (Régularité Élevée)',
      Repetition_Ratio_Mots: '0.2500 (Faible Perplexité)',
      Verdict_Statistique: 'Régularité syntaxique et lexicale détectée.',
      Longueur_Contenu: '987 caractères',
      Latence_Analyse: '450ms'
    }
  },
  { id: 3, type: 'Image/Photo', gravite: 'Modérée', score: 55.00, origine: 'Modèle Open-Source (Type Stable Diffusion)', custodyHash: 'c7b6a5d4e3f2g1h0c7b6a5d4e3f2g1h0',
    indicesXAI: {
      Mesure_Spectrale_Variance: '0.3500',
      Description_Anomalie: 'Variance dans la plage normale, mais motifs subtils dans les zones floues.',
      Seuil_Critique_Simule: 'Hors de (0.2, 1.8)',
      Type_Analyse: 'Analyse Forensique Média'
    }
  },
  { id: 4, type: 'Code Python', gravite: 'Faible', score: 30.10, origine: 'Probablement Humain', custodyHash: 'd6e5f4g3h2i1j0k9d6e5f4g3h2i1j0k9',
    indicesXAI: {
      Burstiness_Simule: '0.1500 (Faible régularité)',
      Repetition_Ratio_Mots: '0.0800 (Haute Perplexité)',
      Verdict_Statistique: 'Structure non-idiomatique, mais variance humaine.',
      Longueur_Contenu: '3000 caractères'
    }
  }
];

// --- Fonction Utilitaires de Style ---

const getStatusColorClass = (gravite) => {
  switch (gravite) {
    case 'Critique': return 'bg-red-700 text-white shadow-red-500/50';
    case 'Élevée': return 'bg-orange-600 text-white shadow-orange-500/50';
    case 'Modérée': return 'bg-yellow-500 text-gray-900 shadow-yellow-500/50';
    case 'Faible': return 'bg-green-600 text-white shadow-green-500/50';
    default: return 'bg-gray-500 text-white';
  }
};

const getStatusRingClass = (gravite) => {
  switch (gravite) {
    case 'Critique': return 'ring-red-600';
    case 'Élevée': return 'ring-orange-500';
    case 'Modérée': return 'ring-yellow-500';
    case 'Faible': return 'ring-green-500';
    default: return 'ring-gray-400';
  }
};

const getStatusIcon = (gravite) => {
  switch (gravite) {
    case 'Critique': return '🚨';
    case 'Élevée': return '🔥';
    case 'Modérée': return '⚠️';
    case 'Faible': return '✅';
    default: return '❓';
  }
};

// --- Composant : Modale du Rapport XAI (Détaillé et Pro) ---
function ReportModal({ report, onClose }) {
  if (!report) return null;

  const finalRecommendation = report.recommandation || (report.gravite === 'Critique' ? "Isoler et neutraliser immédiatement la source de l'artefact. Déclenchement d'une procédure d'incident majeure (PIM)." : "Archivage et surveillance passive. Nécessite une revue trimestrielle.");
  
  const StatusRing = getStatusRingClass(report.gravite);
  const StatusColor = getStatusColorClass(report.gravite);

  // Fonction utilitaire pour tronquer le hash
  const truncateHash = (hash) => {
    return `${hash.substring(0, 8)}...${hash.substring(hash.length - 8)}`;
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-90 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-gray-800 rounded-3xl border border-indigo-500/50 shadow-2xl max-w-5xl w-full p-8 max-h-[95vh] overflow-y-auto transform transition duration-300 scale-100">
        
        <div className="flex justify-between items-start border-b border-indigo-600 pb-4 mb-6">
          <h3 className="text-3xl font-extrabold text-white flex items-center">
            {getStatusIcon(report.gravite)} Rapport de Renseignement #{report.id}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-3xl font-light transition duration-150">
            &times;
          </button>
        </div>

        {/* METRICS DASHBOARD DANS LA MODALE */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          
          {/* Bloc Gravité */}
          <div className={`p-4 rounded-xl shadow-lg border-t-4 ${StatusRing} bg-gray-700`}>
            <p className="text-sm font-medium text-indigo-400">Verdict de Gravité</p>
            <p className={`text-2xl font-bold mt-1 ${report.gravite === 'Critique' ? 'text-red-400' : 'text-green-400'}`}>
              {report.gravite}
            </p>
            <p className="text-xs text-gray-400 mt-1">{report.type} détecté</p>
          </div>

          {/* Bloc Score de Confiance IA */}
          <div className="p-4 rounded-xl shadow-lg border-t-4 border-indigo-500 bg-gray-700">
            <p className="text-sm font-medium text-indigo-400">Score de Confiance IA</p>
            <p className="text-4xl font-extrabold text-indigo-300 mt-1">{report.score.toFixed(2)}%</p>
            <p className="text-xs text-gray-400 mt-1">Seuil d'alerte dépassé.</p>
          </div>
          
          {/* Bloc Chaîne de Custodie */}
          <div className="p-4 rounded-xl shadow-lg border-t-4 border-gray-500 bg-gray-700">
            <p className="text-sm font-medium text-indigo-400">Hash de Custodie (SHA256)</p>
            <p className="text-base font-mono mt-1 text-gray-300 break-all">{truncateHash(report.custodyHash)}</p>
            <p className="text-xs text-gray-400 mt-1">Clé unique de l'artefact pour traçabilité.</p>
          </div>
        </div>

        {/* Recommandation d'Action */}
        <div className={`p-5 rounded-xl mb-8 shadow-xl border-l-4 ${report.gravite === 'Critique' ? 'bg-red-900/40 border-red-500' : 'bg-green-900/30 border-green-500'}`}>
          <p className="font-bold text-xl text-white mb-1">Recommandation Opérationnelle</p>
          <p className="text-gray-300">{finalRecommendation}</p>
          <p className="text-xs font-mono text-gray-500 mt-2">Origine Potentielle: {report.origine}</p>
        </div>

        {/* Indices XAI (Interprétabilité) */}
        <div className="mb-6">
          <h4 className="text-xl font-semibold border-b border-gray-600 pb-2 mb-4 text-white">Indices de Détection (Explainable AI - XAI)</h4>
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(report.indicesXAI || {}).map(([key, value]) => (
              <div key={key} className="bg-gray-700 p-3 border border-gray-600 rounded-xl shadow-inner">
                <dt className="text-xs font-medium text-indigo-400 uppercase tracking-wider">{key.replace(/_/g, ' ')}</dt>
                <dd className="mt-1 text-green-300 font-mono text-sm break-words">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="text-right mt-8 pt-4 border-t border-gray-700">
          <button onClick={onClose} className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-lg hover:bg-indigo-700 transition duration-200 transform hover:scale-105">
            Fermer le Rapport
          </button>
        </div>
      </div>
    </div>
  );
}

// --- Composant : Statistiques Clés (Dashboard Cards) ---
function DashboardStats({ alerts }) {
  // Calculer les statistiques
  const totalAlerts = alerts.length;
  const criticalCount = alerts.filter(a => a.gravite === 'Critique').length;
  const avgScore = totalAlerts > 0 
    ? (alerts.reduce((sum, a) => sum + a.score, 0) / totalAlerts).toFixed(2)
    : 0.00;
  const textAlerts = alerts.filter(a => a.type.includes('Texte') || a.type.includes('Code')).length;

  const Card = ({ title, value, icon, color }) => (
    <div className="p-6 bg-gray-800 rounded-xl shadow-lg border border-gray-700 transition duration-300 hover:border-indigo-600">
      <div className="flex items-center space-x-4">
        <div className={`p-3 rounded-full ${color} bg-opacity-20`}>
          <span className="text-2xl">{icon}</span>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-400">{title}</p>
          <p className="text-3xl font-extrabold text-white">{value}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <Card 
        title="Alertes Totales" 
        value={totalAlerts} 
        icon="📊" 
        color="text-indigo-400" 
      />
      <Card 
        title="Niveau Critique" 
        value={criticalCount} 
        icon="🚨" 
        color="text-red-400" 
      />
      <Card 
        title="Score Moyen IA" 
        value={`${avgScore}%`} 
        icon="⭐" 
        color="text-yellow-400" 
      />
      <Card 
        title="Artefacts Texte/Code" 
        value={textAlerts} 
        icon="📝" 
        color="text-green-400" 
      />
    </div>
  );
}

// --- Composant : Liste des Alertes (AlertTable) ---
function AlertTable({ alerts, onViewDetails, onSort, sortConfig }) {
  
  const getSortIndicator = (key) => {
    if (sortConfig.key !== key) return '↕';
    return sortConfig.direction === 'ascending' ? '▲' : '▼';
  };

  const headers = [
    { key: 'gravite', label: 'Gravité', sortable: true },
    { key: 'score', label: 'Score', sortable: true },
    { key: 'type', label: 'Artefact', sortable: false },
    { key: 'origine', label: 'Origine Potentielle', sortable: false },
    { key: 'custodyHash', label: 'Hash (CdC)', sortable: false },
    { key: 'action', label: 'Rapport', sortable: false },
  ];

  return (
    <div className="bg-gray-800 shadow-2xl rounded-2xl overflow-hidden border border-gray-700">
      <div className="p-6 bg-gray-900 border-b border-indigo-600">
        <h2 className="text-2xl font-extrabold text-white">Flux de Triage en Temps Réel</h2>
        <p className="text-sm text-gray-400 mt-1">Liste des artefacts triés par le moteur XAI.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-900/50">
            <tr>
              {headers.map(header => (
                <th 
                  key={header.key} 
                  className={`px-6 py-3 text-left text-xs font-medium text-indigo-400 uppercase tracking-wider ${header.sortable ? 'cursor-pointer hover:bg-gray-700' : ''}`}
                  onClick={() => header.sortable && onSort(header.key)}
                >
                  {header.label} {header.sortable && <span className="ml-1">{getSortIndicator(header.key)}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {alerts.length > 0 ? (
              alerts.map((alert) => (
                <tr key={alert.id} className="hover:bg-gray-700 transition duration-150">
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 inline-flex text-xs leading-5 font-bold rounded-full shadow-md ${getStatusColorClass(alert.gravite)}`}>
                      {getStatusIcon(alert.gravite)} {alert.gravite}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-300">
                    {alert.score.toFixed(2)}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    {alert.type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                    {alert.origine}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-xs font-mono text-gray-500">
                    {alert.custodyHash.substring(0, 16)}...
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button  
                      onClick={() => onViewDetails(alert)}
                      className="text-indigo-400 hover:text-indigo-300 font-semibold transition duration-150 hover:underline"
                    >
                      Voir Rapport
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="px-6 py-10 text-center text-gray-500 italic">
                  Aucune alerte correspondante. Essayez de soumettre un nouvel artefact ou d'ajuster les filtres.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// --- Composant : Filtres et Recherche ---
function FilterBar({ searchTerm, onSearchChange, selectedGravite, onGraviteFilter, allGravites }) {
    
    // Pour ne pas utiliser alert(), nous utiliserons une modale custom dans App, mais simulons une alerte simple ici.
    const handleButtonClick = (gravite) => {
        onGraviteFilter(gravite);
    };

    const GraviteButton = ({ gravite, isSelected }) => (
        <button
            onClick={() => handleButtonClick(gravite)}
            className={`px-4 py-2 text-sm font-semibold rounded-full transition duration-150 shadow-md ${
                isSelected 
                    ? getStatusColorClass(gravite)
                    : `bg-gray-700 text-gray-300 hover:bg-indigo-600 hover:text-white`
            }`}
        >
            {gravite === 'Tous' ? 'Tous' : getStatusIcon(gravite)} {gravite}
        </button>
    );

    return (
        <div className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Bloc de Recherche */}
                <div className="lg:col-span-1">
                    <label htmlFor="search" className="block text-sm font-medium text-gray-400 mb-2">Recherche Rapide (Hash, Origine, Type)</label>
                    <input
                        type="text"
                        id="search"
                        value={searchTerm}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Rechercher un artefact..."
                        className="w-full p-3 bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-500"
                    />
                </div>

                {/* Bloc de Filtrage par Gravité */}
                <div className="lg:col-span-2">
                    <label className="block text-sm font-medium text-gray-400 mb-2">Filtrer par Niveau de Gravité</label>
                    <div className="flex flex-wrap gap-3">
                        {allGravites.map(gravite => (
                            <GraviteButton 
                                key={gravite}
                                gravite={gravite} 
                                isSelected={selectedGravite === gravite}
                            />
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
}


// --- Composant : Formulaire d'Analyse (AnalysisInputForm) ---
function AnalysisInputForm({ onAnalyze, onShowError }) {



  



    const [dataType, setDataType] = useState('text');
    const [content, setContent] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [simulateError, setSimulateError] = useState(false);

    // Fonction de hachage simplifiée pour la simulation
    const simpleHash = (s) => {
        let hash = 0;
        for (let i = 0; i < s.length; i++) {
            const char = s.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash |= 0; // Convert to 32bit integer
        }
        return Math.abs(hash).toString(16).padStart(32, '0');
    };

    // Logique XAI simplifiée pour le front-end
    const simulateAnalysisLogic = (type, inputContent) => {
        let score;
        let gravite;
        let origine;
        let indicesXAI = {};
        const length = inputContent.length;
        const hashValue = simpleHash(inputContent);

        if (type === 'text' || type === 'code') {
            const words = inputContent.toLowerCase().match(/\b\w+\b/g) || [];
            const uniqueWords = new Set(words).size;
            const repetitionRatio = words.length > 0 ? 1 - (uniqueWords / words.length) : 0;
            
            if (repetitionRatio > 0.15 && length > 100) {
                score = Math.min(99.99, 75 + repetitionRatio * 200);
                gravite = score > 90 ? 'Critique' : 'Élevée';
                origine = gravite === 'Critique' ? 'LLM Avancé, Régularité C-0.1' : 'LLM Modéré, Structure Automatique';
            } else {
                score = Math.random() * 45;
                gravite = score > 30 ? 'Modérée' : 'Faible';
                origine = 'Probablement Humain';
            }

            indicesXAI = {
                'Burstiness_Simule (Rég.)': `${(1 - repetitionRatio).toFixed(4)}`,
                Repetition_Ratio_Mots: `${repetitionRatio.toFixed(4)}`,
                Verdict_Statistique: gravite === 'Critique' ? 'Régularité lexicale suspecte.' : 'Variance humaine détectée.',
                Longueur_Contenu: `${length} caractères`
            };
        } else { // Media (Image/Video)
            const isCriticalFake = Math.random() < 0.6;
            if (isCriticalFake) {
                score = Math.min(99.99, 88 + Math.random() * 8);
                gravite = 'Critique';
                origine = 'GAN/Diffusion de Haute Fidélité (Deepfake)';
                indicesXAI = {
                    Mesure_Spectrale_Variance: '0.0820 (Anomalie)',
                    Description_Anomalie: 'Faible variance et incohérence PRNU.',
                    Type_Analyse: 'Analyse Forensique Média'
                };
            } else {
                score = Math.random() * 40;
                gravite = 'Faible';
                origine = 'Média Authentique';
                indicesXAI = {
                    Mesure_Spectrale_Variance: '1.2500 (Normale)',
                    Description_Anomalie: 'Variance dans la plage normale.',
                    Type_Analyse: 'Analyse Forensique Média'
                };
            }
        }
        return { score, gravite, origine, indicesXAI, custodyHash: hashValue };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (content.trim() === '') return;

        setIsProcessing(true);


        // LIGNE 226 : Déclaration de l'URL de l'API Gateway (Vercel injecte l'URL de Railway ici)
        const API_URL = import.meta.env.VITE_API_GATEWAY_URL ?? 'http://localhost:8080';


        
        try {
            // Simulation d'un appel à l'API Gateway (port 8080)
            await new Promise(resolve => setTimeout(resolve, simulateError ? 200 : 1500)); 

            if (simulateError && Math.random() < 0.5) {
                 throw new Error("Erreur de Latence: Le moteur XAI n'a pas répondu à temps.");
            }


            

            const { score, gravite, origine, indicesXAI, custodyHash } = simulateAnalysisLogic(dataType, content);

            const finalReport = {
                id: Date.now(),
                type: dataType.charAt(0).toUpperCase() + dataType.slice(1),
                gravite,
                score,
                origine,
                custodyHash,
                // On simule une recommandation basée sur la gravité
                recommandation: gravite === 'Critique' ? 'Action d\'isolement immédiate' : gravite === 'Élevée' ? 'Investigation approfondie (Niveau 2)' : 'Archivage et monitoring',
                indicesXAI
            };

            onAnalyze(finalReport);
            setContent('');
            
        } catch (error) {
            onShowError(`Erreur d'Analyse: ${error.message}.`);
            console.error("Erreur d'Analyse:", error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Pour la PoC, nous utilisons le nom, la taille et le type du fichier pour simuler le contenu
            setContent(`File: ${file.name} Size: ${file.size} bytes Type: ${file.type}`);
            if (file.type.startsWith('image')) setDataType('image');
            else if (file.type.startsWith('video') || file.type.startsWith('audio')) setDataType('video');
            else setDataType('text');
        }
    };

    return (
        <div className="p-6 bg-gray-800 shadow-2xl rounded-2xl border-t-4 border-indigo-600 border border-gray-700">
            <h2 className="text-2xl font-bold mb-4 text-white flex justify-between items-center">
                Soumettre un Artefact à l'Analyse 
                <span className="text-sm text-gray-500 font-normal">Moteur XAI Actif</span>
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    
                    {/* Type d'Artefact */}
                    <div className="md:col-span-1">
                        <label className="block text-sm font-medium text-gray-400 mb-1">Type d'Artefact</label>
                        <select
                            value={dataType}
                            onChange={(e) => setDataType(e.target.value)}
                            className="w-full p-3 bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                            disabled={isProcessing}
                        >
                            <option value="text">Texte / Document</option>
                            <option value="code">Code Source</option>
                            <option value="image">Image / Photo</option>
                            <option value="video">Vidéo / Audio</option>
                        </select>
                    </div>

                    {/* Zone de Saisie / Upload */}
                    <div className="md:col-span-3">
                        <label className="block text-sm font-medium text-gray-400 mb-1">Contenu à Analyser / Fichier</label>
                        {dataType === 'text' || dataType === 'code' ? (
                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder={`Saisir le ${dataType} ici (min. 50 caractères pour une analyse fiable)...`}
                                rows="3"
                                className="w-full p-3 bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 resize-none placeholder-gray-500"
                                disabled={isProcessing}
                            />
                        ) : (
                            <input
                                type="file"
                                onChange={handleFileChange}
                                className="w-full p-2.5 bg-gray-700 text-white border border-gray-600 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-500 file:text-white hover:file:bg-indigo-600 cursor-pointer"
                                disabled={isProcessing}
                                accept={dataType === 'image' ? 'image/*' : 'video/*,audio/*'}
                            />
                        )}
                    </div>
                </div>

                {/* Bouton d'Analyse et Option d'Erreur */}
                <div className="flex justify-between items-center pt-2">
                    <div className="flex items-center">
                        <input
                            id="simulateError"
                            type="checkbox"
                            checked={simulateError}
                            onChange={(e) => setSimulateError(e.target.checked)}
                            className="h-4 w-4 text-red-600 border-gray-600 rounded bg-gray-700 focus:ring-red-500"
                        />
                        <label htmlFor="simulateError" className="ml-2 text-sm text-gray-400">
                            Simuler Échec du Moteur XAI (Test de Robustesse)
                        </label>
                    </div>

                    <button
                        type="submit"
                        className={`py-3 px-8 rounded-lg font-bold shadow-lg transition duration-200 transform hover:scale-105
                            ${isProcessing
                                ? 'bg-gray-600 text-gray-300 cursor-not-allowed'
                                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                            }`}
                        disabled={isProcessing || content.trim() === ''}
                    >
                        {isProcessing ? (
                            <span className="flex items-center justify-center">
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                Analyse en cours...
                            </span>
                        ) : (
                            'Lancer le Triage et Générer Rapport'
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

// --- Composant : Message d'Erreur Custom ---
function ErrorMessageModal({ message, onClose }) {
    if (!message) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50">
            <div className="bg-red-800 rounded-xl shadow-2xl max-w-lg w-full p-6 border-t-8 border-red-500">
                <h3 className="text-2xl font-bold text-white mb-3 flex items-center">
                    🚨 Erreur Critique
                </h3>
                <p className="text-red-100 mb-4">{message}</p>
                <div className="text-right">
                    <button onClick={onClose} className="px-6 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition">
                        OK, Fermer
                    </button>
                </div>
            </div>
        </div>
    );
}

// --- Composant Principal (App) ---
export default function App() {
    const [alerts, setAlerts] = useState(initialAlerts);
    const [selectedReport, setSelectedReport] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedGravite, setSelectedGravite] = useState('Tous');
    const [error, setError] = useState(null);
    const [sortConfig, setSortConfig] = useState({ key: 'gravite', direction: 'descending' });

    // FIX TECHNIQUE : Chargement du CDN de Tailwind CSS si l'environnement ne le fait pas.
    useEffect(() => {
        // Vérifie si le script CDN de Tailwind est déjà présent pour éviter les doublons
        if (!document.querySelector('script[src*="tailwindcss.com"]')) {
            const script = document.createElement('script');
            script.src = "https://cdn.tailwindcss.com";
            script.id = "tailwind-cdn-script";
            document.head.appendChild(script);
            
            // Nettoyage lors du démontage (bonne pratique React)
            return () => {
                 const existingScript = document.getElementById('tailwind-cdn-script');
                 if (existingScript) {
                     existingScript.remove();
                 }
            };
        }
    }, []);

    // 1. Logique de Filtrage
    const filteredAlerts = useMemo(() => {
        let currentAlerts = [...alerts];

        // Filtrage par Recherche (Search)
        if (searchTerm) {
            const lowerCaseSearch = searchTerm.toLowerCase();
            currentAlerts = currentAlerts.filter(alert =>
                alert.type.toLowerCase().includes(lowerCaseSearch) ||
                alert.origine.toLowerCase().includes(lowerCaseSearch) ||
                alert.custodyHash.toLowerCase().includes(lowerCaseSearch)
            );
        }

        // Filtrage par Gravité (Filter)
        if (selectedGravite !== 'Tous') {
            currentAlerts = currentAlerts.filter(alert => alert.gravite === selectedGravite);
        }

        // 2. Logique de Tri
        currentAlerts.sort((a, b) => {
            if (sortConfig.key === 'gravite') {
                const aValue = GRAVITE_ORDER[a.gravite] || 0;
                const bValue = GRAVITE_ORDER[b.gravite] || 0;
                if (aValue < bValue) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'ascending' ? 1 : -1;
            }
            
            if (sortConfig.key === 'score') {
                if (a.score < b.score) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (a.score > b.score) return sortConfig.direction === 'ascending' ? 1 : -1;
            }

            return 0;
        });

        return currentAlerts;
    }, [alerts, searchTerm, selectedGravite, sortConfig]);

    // Fonction pour gérer le tri
    const handleSort = useCallback((key) => {
        setSortConfig(prevConfig => {
            let direction = 'descending';
            if (prevConfig.key === key && prevConfig.direction === 'descending') {
                direction = 'ascending';
            }
            return { key, direction };
        });
    }, []);

    // Fonction pour ajouter un nouveau rapport en haut de la liste
    const handleNewAnalysis = (newReport) => {
        setAlerts(prevAlerts => [newReport, ...prevAlerts]);
        setSelectedReport(newReport); // Afficher le rapport immédiatement
    };

    const allGravites = useMemo(() => ['Tous', ...Object.keys(GRAVITE_ORDER).sort((a, b) => GRAVITE_ORDER[b] - GRAVITE_ORDER[a])], []);


    return (
        <div style={{ fontFamily: 'Inter, sans-serif' }} className="min-h-screen bg-gray-900 p-4 sm:p-8 text-white">
             {/* Note: Le script de Tailwind CSS est supposé chargé dans l'environnement */}
            
            <header className="text-center mb-10 pt-4">
                <h1 className="text-5xl font-extrabold text-white leading-tight">
                    AI-Forge Sentinel <span className="text-indigo-500">// Triage & Forensique Média</span>
                </h1>
                <p className="text-xl text-gray-400 mt-2">
                    Tableau de Bord Opérationnel pour la Détection d'Artefacts Générés par IA.
                </p>
            </header>

            <main className="max-w-7xl mx-auto space-y-8">
                
                {/* 1. Dashboard de Statistiques */}
                <DashboardStats alerts={alerts} />

                {/* 2. Module d'Input et de Soumission */}
                <AnalysisInputForm 
                    onAnalyze={handleNewAnalysis} 
                    onShowError={setError}
                />

                {/* 3. Filtres Avancés */}
                <FilterBar
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    selectedGravite={selectedGravite}
                    onGraviteFilter={setSelectedGravite}
                    allGravites={allGravites}
                />

                {/* 4. Liste des Alertes (Tableau) */}
                <AlertTable 
                    alerts={filteredAlerts} 
                    onViewDetails={setSelectedReport} 
                    onSort={handleSort}
                    sortConfig={sortConfig}
                />
            </main>

            {/* Modale du Rapport Détaillé */}
            <ReportModal 
                report={selectedReport} 
                onClose={() => setSelectedReport(null)} 
            />

            {/* Modale d'Erreur Custom */}
            <ErrorMessageModal
                message={error}
                onClose={() => setError(null)}
            />
        </div>
    );
}
