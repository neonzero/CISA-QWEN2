import React from 'react';
import { Check, Globe, Settings } from 'lucide-react';
import { DOMAIN_MAP, CISA_DOMAIN_WEIGHTS } from '../utils/performanceAnalytics';

interface DomainSelectorProps {
  availableDomains: string[];
  selectedDomains: string[];
  onDomainToggle: (domain: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  isDarkMode: boolean;
}

const DomainSelector: React.FC<DomainSelectorProps> = ({
  availableDomains,
  selectedDomains,
  onDomainToggle,
  onSelectAll,
  onClearAll,
  isDarkMode
}) => {
  const getDomainWeight = (domain: string) => {
    return CISA_DOMAIN_WEIGHTS[domain as keyof typeof CISA_DOMAIN_WEIGHTS] || 0.1;
  };

  const getDomainColor = (domain: string) => {
    const weight = getDomainWeight(domain);
    if (weight >= 0.25) return 'from-red-500 to-pink-500';
    if (weight >= 0.15) return 'from-orange-500 to-red-500';
    if (weight >= 0.10) return 'from-yellow-500 to-orange-500';
    return 'from-blue-500 to-indigo-500';
  };

  const allSelected = selectedDomains.length === availableDomains.length;
  const noneSelected = selectedDomains.length === 0;

  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Select Domains
          </h3>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onSelectAll}
            disabled={allSelected}
            className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Select All
          </button>
          <button
            onClick={onClearAll}
            disabled={noneSelected}
            className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-3 py-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {availableDomains.map(domain => {
          const isSelected = selectedDomains.includes(domain);
          const weight = getDomainWeight(domain);
          
          return (
            <button
              key={domain}
              onClick={() => onDomainToggle(domain)}
              className={`relative p-4 rounded-lg border-2 transition-all duration-200 text-left ${
                isSelected
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 bg-white dark:bg-gray-700/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${getDomainColor(domain)}`} />
                    <span className="font-medium text-gray-900 dark:text-gray-100 text-sm">
                      {DOMAIN_MAP[domain as keyof typeof DOMAIN_MAP] || domain}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {domain.length > 30 ? `${domain.substring(0, 30)}...` : domain}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                      Weight: {Math.round(weight * 100)}%
                    </span>
                    <div className="flex-1 bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                      <div 
                        className={`h-full rounded-full bg-gradient-to-r ${getDomainColor(domain)}`}
                        style={{ width: `${weight * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
                
                {isSelected && (
                  <div className="ml-3">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">
            Selected: {selectedDomains.length} of {availableDomains.length} domains
          </span>
          <span className="text-gray-600 dark:text-gray-400">
            Total Weight: {selectedDomains.reduce((sum, domain) => sum + getDomainWeight(domain), 0).toFixed(2)}
          </span>
        </div>
      </div>

      {selectedDomains.length === 0 && (
        <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
            <span className="text-sm text-yellow-700 dark:text-yellow-300">
              Select at least one domain to continue with practice
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default DomainSelector;